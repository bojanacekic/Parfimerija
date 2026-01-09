import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { StorageClient } from "./StorageClient";
import { CheckoutRequestDTO } from "../Domain/DTOs/CheckoutRequestDTO";
import { ISalesService } from "../Domain/services/ISalesService";

export interface FiscalReceiptDTO {
  brojRacuna: string;
  tipProdaje: string;
  nacinPlacanja: string;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
  createdAt: string;
}

export class SalesService implements ISalesService{
  constructor(
    private readonly storageClient: StorageClient,
    private readonly auditing: IAuditingService
  ) {}

  async checkout(dto: CheckoutRequestDTO, userRole: string) {
    const ukupnaKolicina = dto.items.reduce((s, x) => s + x.kolicina, 0);

    // Minimalna procjena ambalaže: 1 ambalaža = 1 parfem u njoj (po vašoj implementaciji)
    // Ako želite drugačije, kasnije mijenjamo formulu bez diranja controllera.
    const brojAmbalaza = ukupnaKolicina;

    await this.auditing.log(AuditLogType.INFO, `[Sales] Checkout start: kolicina=${ukupnaKolicina}, ambalaze=${brojAmbalaza}`);

    // 1) Traži ambalaže od storage servisa
    const storageRes = await this.storageClient.sendPackages(brojAmbalaza, userRole);

if (!storageRes.success) {
  await this.auditing.log(AuditLogType.ERROR, `[Sales] Storage error: ${storageRes.message}`);
  return {
    success: false,
    message: storageRes.message
  };
}

const received = Array.isArray(storageRes.data) ? storageRes.data.length : 0;

    // 2) “Raspakivanje” (trenutno samo audit + log)
    await this.auditing.log(AuditLogType.INFO, `[Sales] Ambalaža raspakovana (simulacija).`);

    // 3) Fiscal receipt (dok nema analytics servisa — mock)
    const receipt: FiscalReceiptDTO = {
      brojRacuna: `FR-${Date.now()}`,
      tipProdaje: dto.tipProdaje,
      nacinPlacanja: dto.nacinPlacanja,
      ukupnoStavki: dto.items.length,
      ukupnaKolicina,
      iznosZaNaplatu: ukupnaKolicina * 10, // placeholder cijena (poslije analytics/price list)
      createdAt: new Date().toISOString(),
    };

    await this.auditing.log(AuditLogType.INFO, `[Sales] Checkout success. Racun=${receipt.brojRacuna}`);

    return {
      success: true,
      requestedPackages: brojAmbalaza,
      receivedPackages: storageRes.data?.length ?? brojAmbalaza,
      receipt
    };
  }
}
