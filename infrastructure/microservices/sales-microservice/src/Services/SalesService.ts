import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { StorageClient } from "./StorageClient";
import {
  AnalyticsClient,
  CreateReceiptRequestDTO,
  FiscalReceiptDTO,
} from "./AnalyticsClient";
import { CheckoutRequestDTO } from "../Domain/DTOs/CheckoutRequestDTO";
import { ISalesService } from "../Domain/services/ISalesService";
import { CatalogService } from "./CatalogService";

export interface CheckoutResponseDTO {
  success: boolean;
  message?: string;
  requestedPackages?: number;
  receivedPackages?: number;
  unpackedPerfumes?: number;
  receipt?: FiscalReceiptDTO;
}

export class SalesService implements ISalesService {
  constructor(
    private readonly storageClient: StorageClient,
    private readonly analyticsClient: AnalyticsClient,
    private readonly catalogService: CatalogService,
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
          message: `Nedovoljna količina parfema ${perfume.naziv}`,
        };
      }
    }

    const ukupnaKolicina = dto.items.reduce(
      (sum, item) => sum + item.kolicina,
      0
    );

    const PARFEMA_PO_AMBALAZI = 10;
    const brojAmbalaza = Math.ceil(
      ukupnaKolicina / PARFEMA_PO_AMBALAZI
    );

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

    const unpackedPerfumes =
      receivedPackages.length * PARFEMA_PO_AMBALAZI;

    const receiptRequest: CreateReceiptRequestDTO = {
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      items: dto.items,
      prodavac: userRole,
    };

    const analyticsRes =
      await this.analyticsClient.createFiscalReceipt(
        receiptRequest
      );

    const receipt: FiscalReceiptDTO | undefined =
      analyticsRes.success && analyticsRes.data
        ? analyticsRes.data
        : undefined;

    if (!receipt) {
      await this.auditing.log(
        AuditLogType.WARNING,
        `[Sales] Analytics unavailable – checkout completed without receipt`
      );
    }

    await this.auditing.log(
      AuditLogType.INFO,
      `[Sales] Checkout completed successfully`
    );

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
