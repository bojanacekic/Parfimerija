import { Repository } from "typeorm";
import { ProcessedBatch } from "../Domain/models/ProcessedBatch";
import { IProcessingService } from "../Domain/services/IProcessingService";
import { StartProcessingDTO } from "../Domain/DTOs/StartProcessingDTO";
import { ProcessedBatchDTO } from "../Domain/DTOs/ProcessedBatchDTO";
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
    return map[key] ?? perfumeType; // fallback: isti string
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
      await this.audit.log(AuditLogType.ERROR, `failed: ${e.message}`);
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
}
