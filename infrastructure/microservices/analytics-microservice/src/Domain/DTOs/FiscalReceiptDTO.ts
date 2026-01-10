export type FiscalReceiptItemDTO = {
  perfumeId: number;
  perfumeName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export class FiscalReceiptDTO {
  id!: number;
  brojRacuna!: string;
  tipProdaje!: string;
  nacinPlacanja!: string;

  ukupnoStavki!: number;
  ukupnaKolicina!: number;
  iznosZaNaplatu!: number;

  items!: FiscalReceiptItemDTO[];

  createdAt!: string;
}
