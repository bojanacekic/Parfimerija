export interface FiscalReceiptDTO {
  id: number;
  brojRacuna: string;
  tipProdaje: string;
  nacinPlacanja: string;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
  createdAt: string;
}