export interface CreateFiscalReceiptDTO {
  brojRacuna: string;
  tipProdaje: string;
  nacinPlacanja: string;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
}