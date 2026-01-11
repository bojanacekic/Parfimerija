import { CreatePerformanceReportDTO } from "../../models/performance/CreatePerformanceReportDTO";
import { PerformanceReportDTO } from "../../models/performance/PerformanceReportDTO";
import { RunSimulationDTO } from "../../models/performance/RunSimulationDTO";
import { SimulationResultDTO } from "../../models/performance/SimulationResultDTO";

export interface IPerformanceAPI {
  simulate(token: string, data: RunSimulationDTO): Promise<SimulationResultDTO>;

  createReport(token: string, data: CreatePerformanceReportDTO): Promise<PerformanceReportDTO>;

  getReports(token: string): Promise<PerformanceReportDTO[]>;

  getReportById(token: string, id: number): Promise<PerformanceReportDTO>;

  exportReportPdf(token: string, id: number): Promise<Blob>;
}
