import { SalesAnalysisReportDTO } from "../DTOs/SalesAnalysisReportDTO";

export interface IPdfExportService {
  generateReportPdf(report: SalesAnalysisReportDTO): Promise<Buffer>;
}
