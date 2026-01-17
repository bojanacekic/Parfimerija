import { Repository } from "typeorm";
import { IPerformanceAnalysisService } from "../Domain/services/IPerformanceAnalysisService";
import { PerformanceReport } from "../Domain/models/PerformanceReport";
import {
  CreatePerformanceReportDTO,
  PerformanceReportDTO,
  RunSimulationDTO,
  SimulationResultDTO,
} from "../Domain/DTOs/PerformanceDTOs";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { PdfExportService } from "./PdfExportService";
import { SimulationCalculator } from "../Domain/helpers/SimulationCalculator";
import { ConclusionGenerator } from "../Domain/helpers/ConclusionGenerator";

export class PerformanceAnalysisService implements IPerformanceAnalysisService {
  constructor(
    private readonly reportRepo: Repository<PerformanceReport>,
    private readonly auditing: IAuditingService,
    private readonly pdf: PdfExportService
  ) {}

  async createReport(
    data: CreatePerformanceReportDTO
  ): Promise<PerformanceReportDTO> {
    try {
      const report = this.reportRepo.create({
        nazivIzvestaja: data.nazivIzvestaja,
        algoritam: data.algoritam,
        brojSimulacija: data.brojSimulacija,
        prosecnoVreme: data.prosecnoVreme,
        maksimalnoAmbalaža: data.maksimalnoAmbalaža,
        efikasnost: data.efikasnost,
        zakljucak: data.zakljucak,
        opis: data.opis,
      });

      const saved = await this.reportRepo.save(report);

      await this.auditing.log(
        AuditLogType.INFO,
        `[PERFORMANCE] Kreiran izveštaj performansi ID=${saved.id}, algoritam=${saved.algoritam}`
      );

      return this.toDTO(saved);
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Greška pri kreiranju izveštaja performansi";

      await this.auditing.log(
        AuditLogType.ERROR,
        `[PERFORMANCE] Greška pri kreiranju izveštaja: ${message}`
      );

      throw new Error(message);
    }
  }

  async getAllReports(): Promise<PerformanceReportDTO[]> {
    const reports = await this.reportRepo.find({
      order: { createdAt: "DESC" },
    });
    return reports.map((r) => this.toDTO(r));
  }

  async getReportById(id: number): Promise<PerformanceReportDTO> {
    const report = await this.reportRepo.findOne({ where: { id } });
    if (!report) throw new Error("Izveštaj nije pronađen");
    return this.toDTO(report);
  }

  async runSimulation(data: RunSimulationDTO): Promise<SimulationResultDTO> {
    try {
      await this.auditing.log(
        AuditLogType.INFO,
        `[PERFORMANCE] Pokrenuta simulacija: ${data.algoritam}, ${data.brojSimulacija} simulacija`
      );

      const result = SimulationCalculator.runSimulation(
        data.algoritam,
        data.brojSimulacija,
        data.brojAmbalaža
      );

      const zakljucak = ConclusionGenerator.generate(
        data.algoritam,
        result.prosecnoVreme,
        result.maxAmbalaze,
        result.efikasnost
      );

      await this.auditing.log(
        AuditLogType.INFO,
        `[PERFORMANCE] Simulacija završena: prosečno vreme=${result.prosecnoVreme}s, efikasnost=${result.efikasnost}%`
      );

      return {
        algoritam: data.algoritam,
        brojSimulacija: data.brojSimulacija,
        prosecnoVreme: result.prosecnoVreme,
        maksimalnoAmbalaža: result.maxAmbalaze,
        efikasnost: result.efikasnost,
        zakljucak,
        detalji: result.detalji,
      };
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Greška pri simulaciji performansi";

      await this.auditing.log(
        AuditLogType.ERROR,
        `[PERFORMANCE] Greška pri simulaciji: ${message}`
      );

      throw new Error(message);
    }
  }

  async exportPdf(id: number): Promise<Buffer> {
    const report = await this.getReportById(id);
    return await this.pdf.generateReportPdf(report);
  }

  private toDTO(entity: PerformanceReport): PerformanceReportDTO {
    return {
      id: entity.id,
      nazivIzvestaja: entity.nazivIzvestaja,
      algoritam: entity.algoritam,
      brojSimulacija: entity.brojSimulacija,
      prosecnoVreme: Number(entity.prosecnoVreme),
      maksimalnoAmbalaža: entity.maksimalnoAmbalaža,
      efikasnost: Number(entity.efikasnost),
      zakljucak: entity.zakljucak,
      opis: entity.opis,
      createdAt: entity.createdAt.toISOString(),
    };
  }
}