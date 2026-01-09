import { CartItemDTO } from "./CartItemDTO";

export type CheckoutRequestDTO = {
  items: CartItemDTO[];
  tipProdaje: "MALOPRODAJA" | "VELEPRODAJA";
  nacinPlacanja: "GOTOVINA" | "UPLATA" | "KARTICA";
};
