import { Repository } from "typeorm";
import { ISalesAnalysisService } from "../Domain/services/ISalesAnalysisService";
import { SalesAnalysisReport } from "../Domain/models/SalesAnalysisReport";
import { CreateSalesAnalysisReportDTO } from "../Domain/DTOs/CreateSalesAnalysisReportDTO";
import { SalesAnalysisReportDTO } from "../Domain/DTOs/SalesAnalysisReportDTO";

export class SalesAnalysisService implements ISalesAnalysisService {
  constructor(
    private readonly repo: Repository<SalesAnalysisReport>
  ) {}

  async createReport(
    data: CreateSalesAnalysisReportDTO
  ): Promise<SalesAnalysisReportDTO> {
    const report = this.repo.create({
      nazivIzvestaja: data.nazivIzvestaja,
      opis: data.opis,
      period: data.period,
      ukupnaProdaja: data.ukupnaProdaja,
      ukupnaZarada: data.ukupnaZarada,
    });

    const saved = await this.repo.save(report);

    return this.toDTO(saved);
  }

  async getAllReports(): Promise<SalesAnalysisReportDTO[]> {
    const reports = await this.repo.find({
      order: { createdAt: "DESC" },
    });

    return reports.map(r => this.toDTO(r));
  }

  async getReportById(id: number): Promise<SalesAnalysisReportDTO> {
    const report = await this.repo.findOne({ where: { id } });

    if (!report) {
      throw new Error("Izveštaj nije pronađen");
    }

    return this.toDTO(report);
  }

  private toDTO(entity: SalesAnalysisReport): SalesAnalysisReportDTO {
    return {
      id: entity.id,
      nazivIzvestaja: entity.nazivIzvestaja,
      opis: entity.opis,
      period: entity.period,
      ukupnaProdaja: entity.ukupnaProdaja,
      ukupnaZarada: Number(entity.ukupnaZarada),
      createdAt: entity.createdAt.toISOString(),
    };
  }
}