import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { StorageClient } from "./StorageClient";
import { AnalyticsClient, CreateReceiptRequestDTO, FiscalReceiptDTO } from "./AnalyticsClient";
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
    const startTime = Date.now();
    
    await this.auditing.log(
      AuditLogType.INFO, 
      `[Sales] Checkout initiated by ${userRole} with ${dto.items.length} items`
    );

    try {
      const catalog = await this.catalogService.getCatalog();
      
      for (const item of dto.items) {
        const perfume = catalog.find(p => p.id === item.parfemId);
        
        if (!perfume) {
          await this.auditing.log(
            AuditLogType.ERROR, 
            `[Sales] Perfume not found in catalog: ID ${item.parfemId}`
          );
          return {
            success: false,
            message: `Parfem sa ID ${item.parfemId} nije pronađen u katalogu`
          };
        }

        if (perfume.dostupno < item.kolicina) {
          await this.auditing.log(
            AuditLogType.WARNING, 
            `[Sales] Insufficient stock for ${perfume.naziv}: requested ${item.kolicina}, available ${perfume.dostupno}`
          );
          return {
            success: false,
            message: `Nedovoljna količina parfema ${perfume.naziv}. Dostupno: ${perfume.dostupno}, traženo: ${item.kolicina}`
          };
        }
      }

      const ukupnaKolicina = dto.items.reduce((sum, item) => sum + item.kolicina, 0);
      const PARFEMA_PO_AMBALAZI = 10;
      const brojAmbalaza = Math.ceil(ukupnaKolicina / PARFEMA_PO_AMBALAZI);

      await this.auditing.log(
        AuditLogType.INFO, 
        `[Sales] Calculated: ${ukupnaKolicina} perfumes, ${brojAmbalaza} packages needed`
      );

      const storageRes = await this.storageClient.sendPackages(brojAmbalaza, userRole);

      if (!storageRes.success) {
        await this.auditing.log(
          AuditLogType.ERROR, 
          `[Sales] Storage request failed: ${storageRes.message}`
        );
        return {
          success: false,
          message: storageRes.message || "Greška pri slanju ambalаža iz skladišta"
        };
      }

      const receivedPackages = Array.isArray(storageRes.data) ? storageRes.data : [];
      
      await this.auditing.log(
        AuditLogType.INFO, 
        `[Sales] Received ${receivedPackages.length} packages from warehouse`
      );

      const parfemiIds: number[] = [];
      
      for (const pkg of receivedPackages) {
        try {
          const ids = JSON.parse(pkg.parfemiIds || "[]");
          parfemiIds.push(...ids);
        } catch (error) {
          await this.auditing.log(
            AuditLogType.WARNING, 
            `[Sales] Failed to parse perfume IDs from package ${pkg.id}`
          );
        }
      }

      await this.auditing.log(
        AuditLogType.INFO, 
        `[Sales] Unpacked ${parfemiIds.length} perfumes from ${receivedPackages.length} packages`
      );

      if (parfemiIds.length < ukupnaKolicina) {
        await this.auditing.log(
          AuditLogType.WARNING, 
          `[Sales] Insufficient perfumes: needed ${ukupnaKolicina}, got ${parfemiIds.length}`
        );
        return {
          success: false,
          message: `Nedovoljno parfema u ambalаžama. Potrebno: ${ukupnaKolicina}, dobijeno: ${parfemiIds.length}`
        };
      }

      const receiptRequest: CreateReceiptRequestDTO = {
        tipProdaje: dto.tipProdaje,
        nacinPlacanja: dto.nacinPlacanja,
        items: dto.items,
        prodavac: userRole
      };

      const analyticsRes = await this.analyticsClient.createFiscalReceipt(receiptRequest);

      if (!analyticsRes.success || !analyticsRes.data) {
        await this.auditing.log(
          AuditLogType.ERROR, 
          `[Sales] Analytics service failed: ${analyticsRes.message}`
        );
        return {
          success: false,
          message: analyticsRes.message || "Greška pri kreiranju fiskalnog računa"
        };
      }

      const duration = Date.now() - startTime;
      await this.auditing.log(
        AuditLogType.INFO, 
        `[Sales] Checkout completed successfully in ${duration}ms. Receipt: ${analyticsRes.data.brojRacuna}`
      );

      return {
        success: true,
        requestedPackages: brojAmbalaza,
        receivedPackages: receivedPackages.length,
        unpackedPerfumes: parfemiIds.length,
        receipt: analyticsRes.data
      };

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      
      await this.auditing.log(
        AuditLogType.ERROR, 
        `[Sales] Checkout failed with exception: ${errorMsg}`
      );

      return {
        success: false,
        message: `Greška tokom checkout procesa: ${errorMsg}`
      };
    }
  }

  async getAllReceipts(): Promise<FiscalReceiptDTO[]> {
    const result = await this.analyticsClient.getAllReceipts();
    
    if (!result.success || !result.data) {
      await this.auditing.log(
        AuditLogType.ERROR, 
        `[Sales] Failed to fetch receipts: ${result.message}`
      );
      return [];
    }

    return result.data;
  }

  async getReceiptById(id: number): Promise<FiscalReceiptDTO | null> {
    const result = await this.analyticsClient.getReceiptById(id);
    
    if (!result.success || !result.data) {
      return null;
    }

    return result.data;
  }
}