export type SaleType = "MALOPRODAJA" | "VELEPRODAJA";
export type PaymentMethod = "GOTOVINA" | "UPLATA" | "KARTICA";

export interface CheckoutItemDTO {
  parfemId: number;
  kolicina: number;
}

export interface CheckoutRequestDTO {
  items: CheckoutItemDTO[];
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
}
