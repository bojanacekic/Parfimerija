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

  // Dohvati katalog
  const catalog = await this.catalogService.getCatalog();

  // Validacija - proveri da li parfemi postoje i ima ih dovoljno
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

  const ukupnaKolicina = dto.items.reduce(
    (sum, item) => sum + item.kolicina,
    0
  );

  const PARFEMA_PO_AMBALAZI = 10;
  const brojAmbalaza = Math.ceil(ukupnaKolicina / PARFEMA_PO_AMBALAZI);

  // Dohvati pakete iz skladišta
  const storageRes = await this.storageClient.sendPackages(
    brojAmbalaza,
    userRole
  );

  if (!storageRes.success) {
    return {
      success: false,
      message:
        storageRes.message ||
        "Greška pri slanju ambalаža iz skladišta",
    };
  }

  const receivedPackages = Array.isArray(storageRes.data)
    ? storageRes.data
    : [];

  const unpackedPerfumes = receivedPackages.length * PARFEMA_PO_AMBALAZI;

  // 👇 GENERIŠI BROJ RAČUNA
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 6).toUpperCase();
  const brojRacuna = `FR-${timestamp}-${random}`;

  console.log(`[SalesService] Generated receipt number: ${brojRacuna}`);

  // 👇 TRANSFORMIŠI DTO.ITEMS U FORMAT ZA ANALYTICS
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

  // 👇 KREIRAJ ZAHTEV ZA ANALYTICS
  const receiptRequest: CreateReceiptRequestDTO = {
    brojRacuna: brojRacuna,
    tipProdaje: dto.tipProdaje,
    nacinPlacanja: dto.nacinPlacanja,
    items: analyticsItems,  // 👈 KORISTI TRANSFORMISANE ITEME
    prodavac: userRole,
  };

  console.log("[SalesService] Sending receipt to Analytics:", JSON.stringify(receiptRequest, null, 2));

  // Pošalji zahtev Analytics mikroservisu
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
