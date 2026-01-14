import { SaleType } from "../enums/SaleType";
import { PaymentMethod } from "../enums/PaymentMethod";

export interface FiscalReceiptDTO {
  id?: number;
  brojRacuna: string;
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
  items: Array<{
    perfumeId: number;
    perfumeName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
  createdAt: string;
}