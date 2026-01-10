export interface CreateSalesAnalysisReportDTO {
  nazivIzvestaja: string;
  opis: string;
  period: "MESEC" | "NEDELJA" | "GODINA" | "UKUPNO";
  ukupnaProdaja: number;
  ukupnaZarada: number;
}