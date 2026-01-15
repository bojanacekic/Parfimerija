import { PerformanceReportDTO } from "../DTOs/PerformanceReportDTO";

export interface IPdfExportService {
  generateReportPdf(report: PerformanceReportDTO): Promise<Buffer>;
}