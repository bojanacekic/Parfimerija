import { SaleType } from "../enums/SaleType";
import { PaymentMethod } from "../enums/PaymentMethod";
import { AnalyticsReceiptItemDTO } from "./AnalyticsReceiptItemDTO";

export interface CreateReceiptRequestDTO {
  brojRacuna: string;
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
  items: AnalyticsReceiptItemDTO[];
  prodavac?: string;
}