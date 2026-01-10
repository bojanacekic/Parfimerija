import {
  SalesAnalysisReportDTO,
  FiscalReceiptDTO,
  SalesSummaryDTO,
  SalesTrendDTO,
  TopPerfumeDTO,
  SalesPeriod,
} from "../../models/analytics/AnalyticsDTOs";

export interface IAnalyticsAPI {
  // reports
  getReports(token: string): Promise<SalesAnalysisReportDTO[]>;
  getReportById(token: string, id: number): Promise<SalesAnalysisReportDTO>;
  exportReportPdf(token: string, id: number): Promise<Blob>;

  // analytics
  getSummary(token: string, period: SalesPeriod): Promise<SalesSummaryDTO>;
  getTrend(token: string): Promise<SalesTrendDTO[]>;
  getTop10(token: string): Promise<TopPerfumeDTO[]>;
  getTop10Revenue(token: string): Promise<{ ukupno: number }>;

  // receipts (optional prikaz)
  getReceipts(token: string): Promise<FiscalReceiptDTO[]>;
  getReceiptById(token: string, id: number): Promise<FiscalReceiptDTO>;
}
