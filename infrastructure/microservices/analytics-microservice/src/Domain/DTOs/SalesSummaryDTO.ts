import { SalesPeriod } from "../types/SalesPeriod";


export interface SalesSummaryDTO {
  period: SalesPeriod;
  ukupnaProdaja: number;
  ukupnaZarada: number;
  ukupnoParfema: number;
}
