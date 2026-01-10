export class CreateSalesAnalysisReportDTO {
  nazivIzvestaja!: string;
  opis!: string;
  period!: string; // MESEC/GODINA/NEDELJA/UKUPNO
  ukupnaProdaja!: number;
  ukupnaZarada!: number;
}
