import { Repository } from "typeorm";
import { ProcessedBatch } from "../Domain/models/ProcessedBatch";
import { IProcessingService } from "../Domain/services/IProcessingService";
import { StartProcessingDTO } from "../Domain/DTOs/StartProcessingDTO";
import { ProcessedBatchDTO } from "../Domain/DTOs/ProcessedBatchDTO";
import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO"; // 👈 DODAJ
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { IProductionClient } from "../Domain/services/IProductionClient";

export class ProcessingService implements IProcessingService {
  constructor(
    private readonly repo: Repository<ProcessedBatch>,
    private readonly audit: IAuditingService,
    private readonly production: IProductionClient
  ) {}

  // mapiranje: koji parfem traži koju biljku (minimalno da radi)
  private plantForPerfume(perfumeType: string): string {
    const key = perfumeType.trim().toLowerCase();
    const map: Record<string, string> = {
      lavender: "Lavender",
      rose: "Rose",
      jasmine: "Jasmine",
    };
    return map[key] ?? perfumeType;
  }

  async start(data: StartProcessingDTO): Promise<ProcessedBatchDTO> {
    try {
      const totalMl = data.bottleCount * data.bottleVolumeMl;
      const plantsNeeded = Math.ceil(totalMl / 50);
      const plantType = this.plantForPerfume(data.perfumeType);

      await this.audit.log(
        AuditLogType.INFO,
        `start: perfume=${data.perfumeType}, bottles=${data.bottleCount}x${data.bottleVolumeMl}ml => total=${totalMl}ml, plantsNeeded=${plantsNeeded} (${plantType})`
      );

      const harvestRes = await this.production.harvest(plantType, plantsNeeded);

      if (!harvestRes || typeof harvestRes.harvested !== "number") {
        throw new Error("Invalid harvest response from production");
      }

      const batch = this.repo.create({
        perfumeType: data.perfumeType.trim(),
        bottleCount: data.bottleCount,
        bottleVolumeMl: data.bottleVolumeMl,
        totalMl,
        plantsNeeded,
      });

      const saved = await this.repo.save(batch);

      await this.audit.log(
        AuditLogType.INFO,
        `success: batchId=${saved.id}, harvested=${harvestRes.harvested}/${plantsNeeded}`
      );

      return saved;
    } catch (e: any) {
      await this.audit.log(AuditLogType.ERROR, `error: ${e.message}`);
      throw e;
    }
  }

  async getAll(): Promise<ProcessedBatchDTO[]> {
    return this.repo.find({ order: { createdAt: "DESC" } });
  }

  async getById(id: number): Promise<ProcessedBatchDTO> {
    const batch = await this.repo.findOne({ where: { id } });
    if (!batch) throw new Error("Batch not found");
    return batch;
  }

  // 👇 POPRAVI - zameni this.repository sa this.repo
  async getCatalog(): Promise<PerfumeDTO[]> {
    try {
      console.log("[ProcessingService] Fetching catalog from database...");

      // Dohvati sve processed batches - KORISTI this.repo umesto this.repository
      const batches = await this.repo.find({
        order: { createdAt: "DESC" },
      });

      console.log(`[ProcessingService] Found ${batches.length} batches`);

      // Transformiši u PerfumeDTO format
      const perfumes: PerfumeDTO[] = batches.map((batch: ProcessedBatch) => ({
        id: batch.id,
        naziv: this.formatPerfumeName(batch.perfumeType),
        tip: this.determinePerfumeType(batch.perfumeType),
        netoMl: batch.bottleVolumeMl,
        serijskiBroj: `PP-2025-${batch.id}`,
        cena: this.calculatePrice(batch.bottleVolumeMl),
        dostupno: batch.bottleCount,
      }));

      console.log(`[ProcessingService] Returning ${perfumes.length} perfumes`);

      return perfumes;
    } catch (error) {
      console.error("[ProcessingService] Error fetching catalog:", error);
      throw new Error("Failed to fetch perfume catalog");
    }
  }

  // Pomoćne metode
  private formatPerfumeName(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  private determinePerfumeType(type: string): "PARFEM" | "KOLONJSKA_VODA" {
    const parfemTypes = ["ruza", "rose", "jasmine"];
    return parfemTypes.includes(type.toLowerCase())
      ? "PARFEM"
      : "KOLONJSKA_VODA";
  }

  private calculatePrice(volumeMl: number): number {
    const basePrice = 1000; // RSD
    const pricePerMl = 10; // RSD po ml
    return basePrice + volumeMl * pricePerMl;
  }
}