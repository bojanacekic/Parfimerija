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

export class SalesService implements ISalesService {

  constructor(
    private readonly storageClient: IStorageClient,
    private readonly analyticsClient: IAnalyticsClient,
    private readonly catalogService: ICatalogService,
    private readonly processingClient: IProcessingClient,
    private readonly auditing: IAuditingService
  ) { }

  async checkout(dto: CheckoutRequestDTO, userRole: string): Promise<CheckoutResponseDTO> {

    await this.auditing.log(AuditLogType.INFO, `[Sales] Checkout initiated by ${userRole}`);

    const catalog = await this.catalogService.getCatalog();


    const unavailableItems: {
      parfemId: number;
      naziv: string;
      requested: number;
      available: number;
    }[] = [];

    for (const item of dto.items) {
      const perfume = catalog.find(p => p.id === item.parfemId);

      if (!perfume || perfume.dostupno < item.kolicina) {
        unavailableItems.push({
          parfemId: item.parfemId,
          naziv: perfume?.naziv ?? "Nepoznat",
          requested: item.kolicina,
          available: perfume?.dostupno ?? 0
        });
      }
    }

    if (unavailableItems.length > 0) {
      await this.auditing.log(
        AuditLogType.WARNING,
        `[Sales] Checkout ODBIJEN – nema dovoljno parfema`
      );

      return {
        success: false,
        message: "Nedovoljna količina parfema",
        unavailableItems
      };
    }


    const ukupnaKolicina = dto.items.reduce((s, i) => s + i.kolicina, 0);

    const PARFEMA_PO_AMBALAZI = 10;
    const brojAmbalaza = Math.ceil(ukupnaKolicina / PARFEMA_PO_AMBALAZI);

    const requestedPerfumeIds: number[] = [];
    for (const item of dto.items) {
      for (let k = 0; k < item.kolicina; k++) {
        requestedPerfumeIds.push(item.parfemId);
      }
    }


    const storageRes = await this.storageClient.sendPackages(
      brojAmbalaza,
      userRole,
      requestedPerfumeIds
    );

    if (!storageRes.success) {
      return {
        success: false,
        message: storageRes.message || "Greška pri slanju ambalaža"
      };
    }


    for (const item of dto.items) {
  const saleRes = await this.processingClient.registerSale(
    item.parfemId,
    item.kolicina
  );

  if (!saleRes.success) {
    await this.auditing.log(
      AuditLogType.ERROR,
      `[Sales] registerSale failed: ${saleRes.message ?? ""}`
    );

    return {
      success: false,
      message: saleRes.message || "Greška pri registraciji prodaje"
    };
  }
}



    const brojRacuna = `FR-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const analyticsItems = dto.items.map(item => {
      const perfume = catalog.find(p => p.id === item.parfemId)!;
      return {
        perfumeId: perfume.id,
        perfumeName: perfume.naziv,
        quantity: item.kolicina,
        unitPrice: perfume.cena,
        lineTotal: perfume.cena * item.kolicina
      };
    });

    const receiptRequest: CreateReceiptRequestDTO = {
      brojRacuna,
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      items: analyticsItems,
      prodavac: userRole
    };

    const analyticsRes =
      await this.analyticsClient.createFiscalReceipt(receiptRequest);

    await this.catalogService.refreshCatalog();

    return {
      success: true,
      requestedPackages: brojAmbalaza,
      receivedPackages: brojAmbalaza,
      unpackedPerfumes: ukupnaKolicina,
      receipt: analyticsRes.success ? analyticsRes.data : undefined
    };
  }

  async getAllReceipts(): Promise<FiscalReceiptDTO[]> {
    const r = await this.analyticsClient.getAllReceipts();
    return r.success ? r.data ?? [] : [];
  }

  async getReceiptById(id: number): Promise<FiscalReceiptDTO | null> {
    const r = await this.analyticsClient.getReceiptById(id);
    return r.success ? r.data ?? null : null;
  }
}
