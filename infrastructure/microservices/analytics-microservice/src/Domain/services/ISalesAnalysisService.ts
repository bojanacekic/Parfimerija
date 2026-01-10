import { CreateSalesAnalysisReportDTO } from "../DTOs/CreateSalesAnalysisReportDTO";
import { SalesAnalysisReportDTO } from "../DTOs/SalesAnalysisReportDTO";

export interface ISalesAnalysisService {
  createReport(data: CreateSalesAnalysisReportDTO): Promise<SalesAnalysisReportDTO>;
  getAllReports(): Promise<SalesAnalysisReportDTO[]>;
  getReportById(id: number): Promise<SalesAnalysisReportDTO>;
}