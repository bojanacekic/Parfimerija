import { CheckoutRequestDTO } from "../../Domain/DTOs/CheckoutRequestDTO";

export class CheckoutValidator {
  static validate(body: any): { ok: boolean; message?: string } {
    const b = body as CheckoutRequestDTO;

    if (!b || !Array.isArray(b.items) || b.items.length === 0) {
      return { ok: false, message: "Items je obavezan i mora imati bar jednu stavku." };
    }

    for (const it of b.items) {
      if (typeof it.parfemId !== "number" || it.parfemId <= 0) {
        return { ok: false, message: "parfemId mora biti pozitivan broj." };
      }
      if (typeof it.kolicina !== "number" || it.kolicina <= 0) {
        return { ok: false, message: "kolicina mora biti pozitivan broj." };
      }
    }

    const allowedSale = ["MALOPRODAJA", "VELEPRODAJA"];
    const allowedPay = ["GOTOVINA", "UPLATA", "KARTICA"];

    if (!allowedSale.includes((b as any).tipProdaje)) {
      return { ok: false, message: "tipProdaje mora biti MALOPRODAJA ili VELEPRODAJA." };
    }
    if (!allowedPay.includes((b as any).nacinPlacanja)) {
      return { ok: false, message: "nacinPlacanja mora biti GOTOVINA, UPLATA ili KARTICA." };
    }

    return { ok: true };
  }
}
