import { 
  CreatePerformanceReportDTO,
  PerformanceReportDTO,
  RunSimulationDTO,
  SimulationResultDTO 
} from "../DTOs/PerformanceDTOs";

export interface IPerformanceAnalysisService {
  // CRUD operacije za izveštaje
  createReport(data: CreatePerformanceReportDTO): Promise<PerformanceReportDTO>;
  getAllReports(): Promise<PerformanceReportDTO[]>;
  getReportById(id: number): Promise<PerformanceReportDTO>;
  
  // Simulacije
  runSimulation(data: RunSimulationDTO): Promise<SimulationResultDTO>;
  
  // PDF export
  exportPdf(id: number): Promise<Buffer>;
}