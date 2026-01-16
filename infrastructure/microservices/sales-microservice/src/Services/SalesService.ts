import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { FiscalReceiptDTO } from "../Domain/DTOs/FiscalReceiptDTO";
import { CheckoutRequestDTO } from "../Domain/DTOs/CheckoutRequestDTO";
import { ISalesService } from "../Domain/services/ISalesService";
import { CreateReceiptRequestDTO } from "../Domain/DTOs/CreateReceiptRequestDTO";
import { CheckoutResponseDTO } from "../Domain/DTOs/CheckoutResponseDTO";
import { IStorageClient } from "../Domain/services/IStorageClient";
import { IAnalyticsClient } from "../Domain/services/IAnalyticsClient";
import { ICatalogService } from "../Domain/services/ICatalogService";
import { IProcessingClient } from "../Domain/services/IProcessingClient";
import { Db } from "../Database/DbConnectionPool";
import { SalesReceipt } from "../Domain/models/SalesReceipt";
import { SalesReceiptItem } from "../Domain/models/SalesReceiptItem";

export class SalesService implements ISalesService {
  constructor(
    private readonly storageClient: IStorageClient,
    private readonly analyticsClient: IAnalyticsClient,
    private readonly catalogService: ICatalogService,
    private readonly processingClient: IProcessingClient,
    private readonly auditing: IAuditingService
  ) {}

  async checkout(
    dto: CheckoutRequestDTO,
    userRole: string
  ): Promise<CheckoutResponseDTO> {
    await this.auditing.log(
      AuditLogType.INFO,
      `[Sales] Checkout initiated by ${userRole}`
    );

    const catalog = await this.catalogService.getCatalog();

    // STRIKTNA PROVERA - SVE ILI NIŠTA
    const unavailableItems: Array<{
      parfemId: number;
      naziv: string;
      requested: number;
      available: number;
    }> = [];

    for (const item of dto.items) {
      const perfume = catalog.find((p) => p.id === item.parfemId);
      
      if (!perfume) {
        unavailableItems.push({
          parfemId: item.parfemId,
          naziv: `Nepoznat parfem (ID: ${item.parfemId})`,
          requested: item.kolicina,
          available: 0,
        });
        continue;
      }

      // STRIKTNA PROVERA: Mora biti TAČNO tražena količina ili više
      if (perfume.dostupno < item.kolicina) {
        unavailableItems.push({
          parfemId: item.parfemId,
          naziv: perfume.naziv,
          requested: item.kolicina,
          available: perfume.dostupno,
        });
      }
    }

    // Ako bilo šta nedostaje, ODBIJ CELU TRANSAKCIJU
    if (unavailableItems.length > 0) {
      await this.auditing.log(
        AuditLogType.WARNING,
        `[Sales] Checkout ODBIJEN - nedostaje ${unavailableItems.length} parfem(a)`
      );

      const errorMessages = unavailableItems.map(
        (item) =>
          `${item.naziv}: Traženo ${item.requested}, dostupno ${item.available}`
      );

      return {
        success: false,
        message: `Nedovoljna količina za tražene parfeme:\n${errorMessages.join("\n")}`,
        unavailableItems,
      };
    }

    // SVE JE DOSTUPNO - nastavi sa prodajom
    const ukupnaKolicina = dto.items.reduce((s, i) => s + i.kolicina, 0);
    const PARFEMA_PO_AMBALAZI = 10;
    const brojAmbalaza = Math.ceil(ukupnaKolicina / PARFEMA_PO_AMBALAZI);

    const requestedPerfumeIds = dto.items.map((item) => item.parfemId);

    const storageRes = await this.storageClient.sendPackages(
      brojAmbalaza,
      userRole,
      requestedPerfumeIds
    );

    if (!storageRes.success) {
      return {
        success: false,
        message:
          storageRes.message || "Greška pri slanju ambalаža iz skladišta",
      };
    }

    // Registruj prodaju
    try {
      for (const item of dto.items) {
        await this.processingClient.registerSale(
          item.parfemId,
          item.kolicina
        );
      }
    } catch (e) {
      await this.auditing.log(
        AuditLogType.ERROR,
        `[Sales] registerSale failed: ${
          e instanceof Error ? e.message : "unknown error"
        }`
      );
      return {
        success: false,
        message: "Greška pri registraciji prodaje",
      };
    }

    const receivedPackages = Array.isArray(storageRes.data)
      ? storageRes.data
      : [];
    const unpackedPerfumes = receivedPackages.length * PARFEMA_PO_AMBALAZI;

    const brojRacuna = `FR-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    const analyticsItems = dto.items.map((item) => {
      const perfume = catalog.find((p) => p.id === item.parfemId)!;
      return {
        perfumeId: perfume.id,
        perfumeName: perfume.naziv,
        quantity: item.kolicina,
        unitPrice: perfume.cena,
        lineTotal: perfume.cena * item.kolicina,
      };
    });

    const receiptRequest: CreateReceiptRequestDTO = {
      brojRacuna,
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      items: analyticsItems,
      prodavac: userRole,
    };

    if (Db.isInitialized) {
      const receiptRepo = Db.getRepository(SalesReceipt);
      const itemRepo = Db.getRepository(SalesReceiptItem);

      const receipt = await receiptRepo.save({
        brojRacuna,
        tipProdaje: dto.tipProdaje,
        nacinPlacanja: dto.nacinPlacanja,
        ukupanIznos: analyticsItems.reduce((s, it) => s + it.lineTotal, 0),
        brojStavki: analyticsItems.length,
        syncedWithAnalytics: false,
      });

      await itemRepo.save(
        analyticsItems.map((it) => ({
          receipt,
          perfumeId: it.perfumeId,
          perfumeName: it.perfumeName,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          lineTotal: it.lineTotal,
        }))
      );
    }

    const analyticsRes =
      await this.analyticsClient.createFiscalReceipt(receiptRequest);

    await this.catalogService.refreshCatalog();

    return {
      success: true,
      requestedPackages: brojAmbalaza,
      receivedPackages: receivedPackages.length,
      unpackedPerfumes,
      receipt: analyticsRes.success ? analyticsRes.data : undefined,
    };
  }

  async getAllReceipts(): Promise<FiscalReceiptDTO[]> {
    const result = await this.analyticsClient.getAllReceipts();
    if (result.success && result.data) return result.data;
    return [];
  }

  async getReceiptById(id: number): Promise<FiscalReceiptDTO | null> {
    const result = await this.analyticsClient.getReceiptById(id);
    return result.success ? result.data ?? null : null;
  }
}