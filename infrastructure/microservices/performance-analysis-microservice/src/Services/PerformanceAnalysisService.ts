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

export class PerformanceAnalysisService
  implements IPerformanceAnalysisService
{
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

  async runSimulation(
    data: RunSimulationDTO
  ): Promise<SimulationResultDTO> {
    try {
      await this.auditing.log(
        AuditLogType.INFO,
        `[PERFORMANCE] Pokrenuta simulacija: ${data.algoritam}, ${data.brojSimulacija} simulacija`
      );

      // Parameters of alghorytm
      const config = {
        distribucioni_centar: {
          maxAmbalaze: 3,
          vremePakovanja: 0.5, // s
        },
        magacinski_centar: {
          maxAmbalaze: 1,
          vremePakovanja: 2.5, // s
        },
      };

      const algo =
        data.algoritam === "distribucioni_centar"
          ? config.distribucioni_centar
          : config.magacinski_centar;

      const detalji: {
        simulacijaBroj: number;
        vreme: number;
        obradjeneAmbalaze: number;
      }[] = [];

      let ukupnoVreme = 0;

      // Simulation
      for (let i = 1; i <= data.brojSimulacija; i++) {
        const brojSlanja = Math.ceil(
          data.brojAmbalaža / algo.maxAmbalaze
        );

        const baseVreme = brojSlanja * algo.vremePakovanja;

        // factor
        const jitterFactor = 0.8 + Math.random() * 0.4;
        const vreme = Number(
          (baseVreme * jitterFactor).toFixed(2)
        );

        detalji.push({
          simulacijaBroj: i,
          vreme,
          obradjeneAmbalaze: data.brojAmbalaža,
        });

        ukupnoVreme += vreme;
      }

      const prosecnoVreme = Number(
        (ukupnoVreme / data.brojSimulacija).toFixed(2)
      );

      // Efikasnost
      const referentnoVreme = 10;
      const efikasnost = Math.min(
        100,
        Math.max(
          0,
          Number(
            (
              100 -
              (prosecnoVreme / referentnoVreme) * 50
            ).toFixed(2)
          )
        )
      );

      const zakljucak = this.generateConclusion(
        data.algoritam,
        prosecnoVreme,
        algo.maxAmbalaze,
        efikasnost
      );

      await this.auditing.log(
        AuditLogType.INFO,
        `[PERFORMANCE] Simulacija završena: prosečno vreme=${prosecnoVreme}s, efikasnost=${efikasnost}%`
      );

      return {
        algoritam: data.algoritam,
        brojSimulacija: data.brojSimulacija,
        prosecnoVreme,
        maksimalnoAmbalaža: algo.maxAmbalaze,
        efikasnost,
        zakljucak,
        detalji,
      };
    } catch (e) {
        const message =
          e instanceof Error
            ? e.message
            : "Greška pri simulaciji performansi";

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

  private generateConclusion(
    algoritam: string,
    vreme: number,
    maxAmbalaze: number,
    efikasnost: number
  ): string {
    const name =
      algoritam === "distribucioni_centar"
        ? "Distribucioni centar"
        : "Magacinski centar";

    let zakljucak = `${name} obrađuje maksimalno ${maxAmbalaze} ambalažu po slanju sa prosečnim vremenom nabavke ${vreme}s. `;

    if (efikasnost >= 80) {
      zakljucak +=
        "Algoritam pokazuje odličnu efikasnost i preporučuje se za produkcijsko okruženje.";
    } else if (efikasnost >= 60) {
      zakljucak +=
        "Algoritam pokazuje zadovoljavajuću efikasnost sa prostora za optimizaciju.";
    } else if (efikasnost >= 40) {
      zakljucak +=
        "Algoritam ima umerenu efikasnost i trebalo bi razmotriti optimizacije.";
    } else {
      zakljucak +=
        "Algoritam pokazuje nisku efikasnost i potrebne su značajne optimizacije.";
    }

    return zakljucak;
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
