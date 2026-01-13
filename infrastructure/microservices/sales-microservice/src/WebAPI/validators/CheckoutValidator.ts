import { CheckoutRequestDTO } from "../../Domain/DTOs/CheckoutRequestDTO";

type ValidationResult = { ok: boolean; message?: string };

export class CheckoutValidator {
  static validate(body: CheckoutRequestDTO): ValidationResult {
    const b = body;

    if (!Array.isArray(b.items) || b.items.length === 0) {
      return {
        ok: false,
        message: "Items je obavezan i mora imati bar jednu stavku.",
      };
    }

    for (const it of b.items) {
      if (typeof it.parfemId !== "number" || it.parfemId <= 0) {
        return {
          ok: false,
          message: "parfemId mora biti pozitivan broj.",
        };
      }

      if (typeof it.kolicina !== "number" || it.kolicina <= 0) {
        return {
          ok: false,
          message: "kolicina mora biti pozitivan broj.",
        };
      }
    }

    const allowedSale: CheckoutRequestDTO["tipProdaje"][] = [
      "MALOPRODAJA",
      "VELEPRODAJA",
    ];

    const allowedPay: CheckoutRequestDTO["nacinPlacanja"][] = [
      "GOTOVINA",
      "UPLATA",
      "KARTICA",
    ];

    if (!allowedSale.includes(b.tipProdaje)) {
      return {
        ok: false,
        message: "tipProdaje mora biti MALOPRODAJA ili VELEPRODAJA.",
      };
    }

    if (!allowedPay.includes(b.nacinPlacanja)) {
      return {
        ok: false,
        message: "nacinPlacanja mora biti GOTOVINA, UPLATA ili KARTICA.",
      };
    }

    return { ok: true };
  }
}