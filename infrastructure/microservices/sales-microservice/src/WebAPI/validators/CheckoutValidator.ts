import { CheckoutRequestDTO } from "../../Domain/DTOs/CheckoutRequestDTO";
import { SALE_TYPES, SaleType } from "../../Domain/enums/SaleType";
import { PAYMENT_METHODS, PaymentMethod } from "../../Domain/enums/PaymentMethod";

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

    if (!SALE_TYPES.includes(b.tipProdaje as SaleType)) {
      return {
        ok: false,
        message: `tipProdaje mora biti ${SALE_TYPES.join(" ili ")}.`,
      };
    }

    if (!PAYMENT_METHODS.includes(b.nacinPlacanja as PaymentMethod)) {
      return {
        ok: false,
        message: `nacinPlacanja mora biti ${PAYMENT_METHODS.join(", ")}.`,
      };
    }

    return { ok: true };
  }
}