import { Repository } from "typeorm";
import { ISalesAnalysisService } from "../Domain/services/ISalesAnalysisService";
import { SalesAnalysisReport } from "../Domain/models/SalesAnalysisReport";
import { CreateSalesAnalysisReportDTO } from "../Domain/DTOs/CreateSalesAnalysisReportDTO";
import { SalesAnalysisReportDTO } from "../Domain/DTOs/SalesAnalysisReportDTO";
import { SalesSummaryDTO } from "../Domain/DTOs/SalesSummaryDTO";
import { SalesTrendDTO } from "../Domain/DTOs/SalesTrendDTO";
import { TopPerfumeDTO } from "../Domain/DTOs/TopPerfumeDTO";
import { FiscalReceipt } from "../Domain/models/FiscalReceipt";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { PdfExportService } from "./PdfExportService";

export class SalesAnalysisService implements ISalesAnalysisService {
  constructor(
    private readonly reportRepo: Repository<SalesAnalysisReport>,
    private readonly receiptRepo: Repository<FiscalReceipt>,
    private readonly auditing: IAuditingService,
    private readonly pdf: PdfExportService
  ) {}

  // ✅ HELPER: Mapiranje perioda iz frontend formata u backend format
  private normalizePeriod(period: string): string {
    const p = (period ?? "").toLowerCase();
    if (p === "nedelja") return "week";
    if (p === "mesec") return "month";
    if (p === "godina") return "year";
    if (p === "ukupno") return "total";
    // fallback: već normalizovan period
    return p || "total";
  }

  async createReport(data: CreateSalesAnalysisReportDTO): Promise<SalesAnalysisReportDTO> {
    try {
      const report = this.reportRepo.create({
        nazivIzvestaja: data.nazivIzvestaja,
        opis: data.opis,
        period: data.period,
        ukupnaProdaja: data.ukupnaProdaja,
        ukupnaZarada: data.ukupnaZarada,
      });

      const saved = await this.reportRepo.save(report);

      await this.auditing.log(
        AuditLogType.INFO,
        `[ANALYTICS] Kreiran izveštaj analize prodaje ID=${saved.id}`
      );

      return this.toDTO(saved);
    } catch (e: any) {
      await this.auditing.log(
        AuditLogType.ERROR,
        `[ANALYTICS] Greška pri kreiranju izveštaja: ${e?.message ?? "unknown"}`
      );
      throw e;
    }
  }

  async getAllReports(): Promise<SalesAnalysisReportDTO[]> {
    const existing = await this.reportRepo.find({
      order: { createdAt: "DESC" },
    });

    // ako nema NI JEDNOG izveštaja – napravi UKUPNI
    if (existing.length === 0) {
      const summary = await this.getSummary("total");

      const report = this.reportRepo.create({
        nazivIzvestaja: "Ukupni izveštaj prodaje",
        opis: "Automatski generisan izveštaj analize prodaje",
        period: "UKUPNO",
        ukupnaProdaja: summary.totalQuantity,
        ukupnaZarada: summary.totalRevenue,
      });

      const saved = await this.reportRepo.save(report);

      await this.auditing.log(
        AuditLogType.INFO,
        `[ANALYTICS] Automatski kreiran izveštaj ID=${saved.id}`
      );

      return [this.toDTO(saved)];
    }

    return existing.map((r) => this.toDTO(r));
  }

  async getReportById(id: number): Promise<SalesAnalysisReportDTO> {
    const report = await this.reportRepo.findOne({ where: { id } });
    if (!report) throw new Error("Izveštaj nije pronađen");
    return this.toDTO(report);
  }

  // ✅ FIX: Dodato mapiranje perioda
  async getSummary(period: string): Promise<SalesSummaryDTO> {
    const p = this.normalizePeriod(period);
    const qb = this.receiptRepo.createQueryBuilder("r");

    // MySQL: filter by date
    if (p === "week") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    } else if (p === "month") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)");
    } else if (p === "year") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 1 YEAR)");
    }

    const row = await qb
      .select("COUNT(r.id)", "totalReceipts")
      .addSelect("COALESCE(SUM(r.ukupnaKolicina),0)", "totalQuantity")
      .addSelect("COALESCE(SUM(r.iznosZaNaplatu),0)", "totalRevenue")
      .getRawOne();

    return {
      period: p,
      totalReceipts: Number(row.totalReceipts),
      totalQuantity: Number(row.totalQuantity),
      totalRevenue: Number(row.totalRevenue),
    };
  }

  // ✅ FIX: Dodato mapiranje perioda
  async getTrend(period?: string): Promise<SalesTrendDTO[]> {
    const p = this.normalizePeriod(period ?? "month");
    const qb = this.receiptRepo.createQueryBuilder("r");

    if (p === "week") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    } else if (p === "month") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)");
    } else if (p === "year") {
      qb.where("r.createdAt >= DATE_SUB(NOW(), INTERVAL 1 YEAR)");
    }

    // grupisanje po danu (za week/month), po mesecu (za year)
    if (p === "year") {
      const rows = await qb
        .select("DATE_FORMAT(r.createdAt, '%Y-%m')", "label")
        .addSelect("COALESCE(SUM(r.iznosZaNaplatu),0)", "revenue")
        .addSelect("COALESCE(SUM(r.ukupnaKolicina),0)", "quantity")
        .groupBy("label")
        .orderBy("label", "ASC")
        .getRawMany();

      return rows.map((x) => ({
        label: String(x.label),
        revenue: Number(x.revenue),
        quantity: Number(x.quantity),
      }));
    } else {
      const rows = await qb
        .select("DATE(r.createdAt)", "label")
        .addSelect("COALESCE(SUM(r.iznosZaNaplatu),0)", "revenue")
        .addSelect("COALESCE(SUM(r.ukupnaKolicina),0)", "quantity")
        .groupBy("label")
        .orderBy("label", "ASC")
        .getRawMany();

      return rows.map((x) => ({
        label: String(x.label),
        revenue: Number(x.revenue),
        quantity: Number(x.quantity),
      }));
    }
  }

  async getTop10(): Promise<TopPerfumeDTO[]> {
    // JOIN receipt items
    const rows = await this.receiptRepo
      .createQueryBuilder("r")
      .innerJoin("r.items", "i")
      .select("i.perfumeId", "perfumeId")
      .addSelect("i.perfumeName", "perfumeName")
      .addSelect("SUM(i.quantity)", "totalQuantity")
      .addSelect("SUM(i.lineTotal)", "totalRevenue")
      .groupBy("i.perfumeId")
      .addGroupBy("i.perfumeName")
      .orderBy("totalQuantity", "DESC")
      .limit(10)
      .getRawMany();

    return rows.map((x) => ({
      perfumeId: Number(x.perfumeId),
      perfumeName: String(x.perfumeName),
      totalQuantity: Number(x.totalQuantity),
      totalRevenue: Number(x.totalRevenue),
    }));
  }

  async getTop10Revenue(): Promise<{ revenue: number }> {
    const top10 = await this.getTop10();
    const revenue = Number(top10.reduce((s, x) => s + x.totalRevenue, 0).toFixed(2));
    return { revenue };
  }

  async exportPdf(id: number): Promise<Buffer> {
    const report = await this.getReportById(id);
    return await this.pdf.generateReportPdf(report);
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

  // ✅ FIX: Dodato mapiranje perioda
  async getOrCreateReport(period: string): Promise<SalesAnalysisReportDTO> {
    const normalizedPeriod = this.normalizePeriod(period);
    
    // 1. proveri da li već postoji izveštaj za period
    const existing = await this.reportRepo.findOne({
      where: { period: normalizedPeriod.toUpperCase() },
      order: { createdAt: "DESC" },
    });

    if (existing) {
      return this.toDTO(existing);
    }

    // 2. izračunaj podatke za taj period
    const summary = await this.getSummary(normalizedPeriod);

    // 3. kreiraj novi izveštaj
    const report = this.reportRepo.create({
      nazivIzvestaja: `Izveštaj prodaje - ${normalizedPeriod.toUpperCase()}`,
      opis: `Izveštaj analize prodaje za period ${normalizedPeriod}`,
      period: normalizedPeriod.toUpperCase(),
      ukupnaProdaja: summary.totalQuantity,
      ukupnaZarada: summary.totalRevenue,
    });

    const saved = await this.reportRepo.save(report);

    await this.auditing.log(
      AuditLogType.INFO,
      `[ANALYTICS] Kreiran izveštaj za period=${normalizedPeriod}, id=${saved.id}`
    );

    return this.toDTO(saved);
  }
}