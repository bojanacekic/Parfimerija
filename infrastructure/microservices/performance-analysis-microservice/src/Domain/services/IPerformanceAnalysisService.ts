import { CreatePerformanceReportDTO, PerformanceReportDTO,RunSimulationDTO,SimulationResultDTO} from "../DTOs/PerformanceDTOs";

export interface IPerformanceAnalysisService {
  createReport(data: CreatePerformanceReportDTO): Promise<PerformanceReportDTO>;
  getAllReports(): Promise<PerformanceReportDTO[]>;
  getReportById(id: number): Promise<PerformanceReportDTO>;
  runSimulation(data: RunSimulationDTO): Promise<SimulationResultDTO>;
  exportPdf(id: number): Promise<Buffer>;
}