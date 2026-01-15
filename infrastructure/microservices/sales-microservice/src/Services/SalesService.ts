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

    // Validacija dostupnosti
    for (const item of dto.items) {
      const perfume = catalog.find((p) => p.id === item.parfemId);

      if (!perfume) {
        return {
          success: false,
          message: `Parfem sa ID ${item.parfemId} nije pronađen`,
        };
      }

      if (perfume.dostupno < item.kolicina) {
        return {
          success: false,
          message: `Nedovoljna količina parfema ${perfume.naziv}. Dostupno: ${perfume.dostupno}, traženo: ${item.kolicina}`,
        };
      }
    }

    
    for (const item of dto.items) {
      const saleResult = await this.processingClient.registerSale(
        item.parfemId,
        item.kolicina
      );

      if (!saleResult.success) {
        await this.auditing.log(
          AuditLogType.ERROR,
          `[Sales] Failed to register sale for perfume ${item.parfemId}: ${saleResult.message}`
        );

        return {
          success: false,
          message: `Greška pri registraciji prodaje: ${saleResult.message}`,
        };
      }
    }

    const ukupnaKolicina = dto.items.reduce(
      (sum, item) => sum + item.kolicina,
      0
    );

    const PARFEMA_PO_AMBALAZI = 10;
    const brojAmbalaza = Math.ceil(ukupnaKolicina / PARFEMA_PO_AMBALAZI);

    const storageRes = await this.storageClient.sendPackages(
      brojAmbalaza,
      userRole
    );

    if (!storageRes.success) {
      return {
        success: false,
        message:
          storageRes.message ||
          "Greška pri slanju ambalaža iz skladišta",
      };
    }

    const receivedPackages = Array.isArray(storageRes.data)
      ? storageRes.data
      : [];

    const unpackedPerfumes = receivedPackages.length * PARFEMA_PO_AMBALAZI;

    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    const brojRacuna = `FR-${timestamp}-${random}`;

    console.log(`[SalesService] Generated receipt number: ${brojRacuna}`);

    const analyticsItems = dto.items.map((item) => {
      const perfume = catalog.find((p) => p.id === item.parfemId)!;
      
      return {
        perfumeId: perfume.id,
        perfumeName: perfume.naziv,
        quantity: item.kolicina,
        unitPrice: perfume.cena,
        lineTotal: perfume.cena * item.kolicina
      };
    });

    const receiptRequest: CreateReceiptRequestDTO = {
      brojRacuna: brojRacuna,
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      items: analyticsItems,
      prodavac: userRole,
    };

    console.log("[SalesService] Sending receipt to Analytics:", JSON.stringify(receiptRequest, null, 2));

    const analyticsRes = await this.analyticsClient.createFiscalReceipt(receiptRequest);

    console.log("[SalesService] Analytics response:", JSON.stringify(analyticsRes, null, 2));

    const receipt: FiscalReceiptDTO | undefined =
      analyticsRes.success && analyticsRes.data
        ? analyticsRes.data
        : undefined;

    if (!receipt) {
      await this.auditing.log(
        AuditLogType.WARNING,
        `[Sales] Analytics unavailable – checkout completed without receipt. Error: ${analyticsRes.message}`
      );
    } else {
      await this.auditing.log(
        AuditLogType.INFO,
        `[Sales] Checkout completed successfully. Receipt: ${brojRacuna}`
      );
    }

    
    await this.catalogService.refreshCatalog();

    return {
      success: true,
      requestedPackages: brojAmbalaza,
      receivedPackages: receivedPackages.length,
      unpackedPerfumes,
      receipt,
    };
  }

  async getAllReceipts(): Promise<FiscalReceiptDTO[]> {
    const result = await this.analyticsClient.getAllReceipts();
    if (!result.success || !result.data) return [];
    return result.data;
  }

  async getReceiptById(
    id: number
  ): Promise<FiscalReceiptDTO | null> {
    const result = await this.analyticsClient.getReceiptById(id);
    if (!result.success || !result.data) return null;
    return result.data;
  }
}
