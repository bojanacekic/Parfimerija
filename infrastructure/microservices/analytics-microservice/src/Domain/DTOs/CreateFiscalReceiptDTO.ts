export type CreateFiscalReceiptItemDTO = {
  perfumeId: number;
  perfumeName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export class CreateFiscalReceiptDTO {
  brojRacuna!: string;
  tipProdaje!: string;
  nacinPlacanja!: string;
  items!: CreateFiscalReceiptItemDTO[];
}
