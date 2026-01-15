import { SalesAnalysisReportDTO } from "../../models/analytics/SalesAnalysisReportDTO";
import { FiscalReceiptDTO } from "../../models/analytics/FiscalReceiptDTO";
import { SalesPeriod } from "../../models/analytics/SalesSummaryDTO";
import { TopPerfumeDTO } from "../../models/analytics/TopPerfumeDTO";
import { SalesSummaryDTO } from "../../models/analytics/SalesSummaryDTO";
import { SalesTrendDTO } from "../../models/analytics/SalesTrendDTO";

export interface IAnalyticsAPI {
 
  getReports(token: string): Promise<SalesAnalysisReportDTO[]>;
  getReportById(token: string, id: number): Promise<SalesAnalysisReportDTO>;
  exportReportPdf(token: string, id: number): Promise<Blob>;
  createReport(token: string,data: Omit<SalesAnalysisReportDTO, "id" | "createdAt">): Promise<SalesAnalysisReportDTO>;
  getSummary(token: string, period: SalesPeriod): Promise<SalesSummaryDTO>;
  getTrend(token: string,period?:SalesPeriod): Promise<SalesTrendDTO[]>;
  getTop10(token: string): Promise<TopPerfumeDTO[]>;
  getTop10Revenue(token: string): Promise<{ ukupno: number }>;
  exportReceiptPdf(token: string, id: number): Promise<Blob>;
  getReceipts(token: string): Promise<FiscalReceiptDTO[]>;
  getReceiptById(token: string, id: number): Promise<FiscalReceiptDTO>;
}
