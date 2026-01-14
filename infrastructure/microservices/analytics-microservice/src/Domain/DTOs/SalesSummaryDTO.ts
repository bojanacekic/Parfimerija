export type SalesPeriod = "NEDELJA" | "MESEC" | "GODINA" | "UKUPNO";

export interface SalesSummaryDTO {
  period: SalesPeriod;
  ukupnaProdaja: number;
  ukupnaZarada: number;
  ukupnoParfema: number;
}
