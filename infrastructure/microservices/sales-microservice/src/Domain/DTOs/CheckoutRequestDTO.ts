import { SaleType } from "../enums/SaleType";
import { PaymentMethod } from "../enums/PaymentMethod";
import { CheckoutItemDTO } from "./CheckoutItemDTO";

export interface CheckoutRequestDTO {
  items: CheckoutItemDTO[];
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
}
