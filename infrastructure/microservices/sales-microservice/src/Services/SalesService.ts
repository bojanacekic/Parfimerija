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

    const ukupanIznos = analyticsItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const receiptRequest: CreateReceiptRequestDTO = {
      brojRacuna: brojRacuna,
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      items: analyticsItems,
      prodavac: userRole,
    };

    
    if (Db.isInitialized) {
      try {
        const receiptRepo = Db.getRepository(SalesReceipt);
        const itemRepo = Db.getRepository(SalesReceiptItem);

        const receipt = new SalesReceipt();
        receipt.brojRacuna = brojRacuna;
        receipt.tipProdaje = dto.tipProdaje;
        receipt.nacinPlacanja = dto.nacinPlacanja;
        
        receipt.ukupanIznos = ukupanIznos;
        receipt.brojStavki = analyticsItems.length;
        receipt.syncedWithAnalytics = false;

        const savedReceipt = await receiptRepo.save(receipt);

        const items = analyticsItems.map((item) => {
          const receiptItem = new SalesReceiptItem();
          receiptItem.receiptId = savedReceipt.id;
          receiptItem.perfumeId = item.perfumeId;
          receiptItem.perfumeName = item.perfumeName;
          receiptItem.quantity = item.quantity;
          receiptItem.unitPrice = item.unitPrice;
          receiptItem.lineTotal = item.lineTotal;
          return receiptItem;
        });

        await itemRepo.save(items);

        console.log(`[SalesService] Local receipt saved with ID: ${savedReceipt.id}`);
      } catch (err) {
        console.error("[SalesService] Failed to save local receipt:", err);
        await this.auditing.log(
          AuditLogType.WARNING,
          `[Sales] Failed to save local receipt: ${err instanceof Error ? err.message : "Unknown error"}`
        );
      }
    }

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
        `[Sales] Analytics unavailable – checkout completed with local receipt only. Error: ${analyticsRes.message}`
      );
    } else {
      
      if (Db.isInitialized) {
        try {
          const receiptRepo = Db.getRepository(SalesReceipt);
          const localReceipt = await receiptRepo.findOne({ where: { brojRacuna } });
          
          if (localReceipt) {
            localReceipt.syncedWithAnalytics = true;
            localReceipt.analyticsReceiptId = receipt.id;
            await receiptRepo.save(localReceipt);
          }
        } catch (err) {
          console.error("[SalesService] Failed to update sync status:", err);
        }
      }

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
    if (result.success && result.data) {
      return result.data;
    }

    
    if (Db.isInitialized) {
      try {
        const receipts = await Db.getRepository(SalesReceipt).find({
          relations: ["items"],
          order: { createdAt: "DESC" },
        });

        return receipts.map(this.toFiscalReceiptDTO);
      } catch (err) {
        console.error("[SalesService] Failed to fetch local receipts:", err);
      }
    }

    return [];
  }

  async getReceiptById(
    id: number
  ): Promise<FiscalReceiptDTO | null> {
    
    const result = await this.analyticsClient.getReceiptById(id);
    if (result.success && result.data) {
      return result.data;
    }

    
    if (Db.isInitialized) {
      try {
        const receipt = await Db.getRepository(SalesReceipt).findOne({
          where: { id },
          relations: ["items"],
        });

        if (receipt) {
          return this.toFiscalReceiptDTO(receipt);
        }
      } catch (err) {
        console.error("[SalesService] Failed to fetch local receipt:", err);
      }
    }

    return null;
  }

  private toFiscalReceiptDTO(receipt: SalesReceipt): FiscalReceiptDTO {
  const ukupnoStavki = receipt.items.length;
  const ukupnaKolicina = receipt.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return {
    id: receipt.id,
    brojRacuna: receipt.brojRacuna,
    tipProdaje: receipt.tipProdaje as "MALOPRODAJA" | "VELEPRODAJA",
    nacinPlacanja: receipt.nacinPlacanja as "GOTOVINA" | "UPLATA" | "KARTICA",
    
    iznosZaNaplatu: receipt.ukupanIznos,
    ukupnoStavki,
    ukupnaKolicina,
    createdAt: receipt.createdAt.toISOString(),
    items: receipt.items.map((item) => ({
      perfumeId: item.perfumeId,
      perfumeName: item.perfumeName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  };
}
}