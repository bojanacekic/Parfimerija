import { SalesAnalysisReportDTO } from "../../models/analytics/SalesAnalysisReportDTO";
import { FiscalReceiptDTO } from "../../models/analytics/FiscalReceiptDTO";
import { SalesPeriod } from "../../models/analytics/SalesSummaryDTO";
import { TopPerfumeDTO } from "../../models/analytics/TopPerfumeDTO";
import { SalesSummaryDTO } from "../../models/analytics/SalesSummaryDTO";
import { SalesTrendDTO } from "../../models/analytics/SalesTrendDTO";

export interface IAnalyticsAPI {
  // reports
  getReports(token: string): Promise<SalesAnalysisReportDTO[]>;
  getReportById(token: string, id: number): Promise<SalesAnalysisReportDTO>;
  exportReportPdf(token: string, id: number): Promise<Blob>;
  createReport(token:string,data:any):Promise<SalesAnalysisReportDTO>;
  // analytics
  getSummary(token: string, period: SalesPeriod): Promise<SalesSummaryDTO>;
  getTrend(token: string,period?:SalesPeriod): Promise<SalesTrendDTO[]>;
  getTop10(token: string): Promise<TopPerfumeDTO[]>;
  getTop10Revenue(token: string): Promise<{ ukupno: number }>;

  // receipts (optional prikaz)
  getReceipts(token: string): Promise<FiscalReceiptDTO[]>;
  getReceiptById(token: string, id: number): Promise<FiscalReceiptDTO>;
}
