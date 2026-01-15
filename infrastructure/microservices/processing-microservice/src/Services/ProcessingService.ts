import { Repository } from "typeorm";
import { ProcessedBatch } from "../Domain/models/ProcessedBatch";
import { IProcessingService } from "../Domain/services/IProcessingService";
import { StartProcessingDTO } from "../Domain/DTOs/StartProcessingDTO";
import { ProcessedBatchDTO } from "../Domain/DTOs/ProcessedBatchDTO";
import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { IProductionClient } from "../Domain/services/IProductionClient";

export class ProcessingService implements IProcessingService {
  constructor(
    private readonly repo: Repository<ProcessedBatch>,
    private readonly audit: IAuditingService,
    private readonly production: IProductionClient
  ) {}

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
    const totalMl = data.bottleCount * data.bottleVolumeMl;
    const plantsNeeded = Math.ceil(totalMl / 50);
    const plantType = this.plantForPerfume(data.perfumeType);

    await this.audit.log(
      AuditLogType.INFO,
      `početak prerade: parfem=${data.perfumeType}, bočice=${data.bottleCount}x${data.bottleVolumeMl}ml => ukupno=${totalMl}ml, potrebno biljaka=${plantsNeeded} (${plantType})`
    );

    const harvestRes = await this.production.harvest(
      plantType,
      plantsNeeded
    );

    if (!harvestRes || typeof harvestRes.harvested !== "number") {
      await this.audit.log(
        AuditLogType.ERROR,
        "Invalid harvest response from production"
      );
      throw new Error("Invalid harvest response from production");
    }

    const batch = this.repo.create({
      perfumeType: data.perfumeType.trim(),
      bottleCount: data.bottleCount,
      bottleVolumeMl: data.bottleVolumeMl,
      totalMl,
      plantsNeeded,
      soldCount: 0,
    });

    const saved = await this.repo.save(batch);

    await this.audit.log(
      AuditLogType.INFO,
      `uspešno: batchId=${saved.id}, ubrano=${harvestRes.harvested}/${plantsNeeded}`
    );

    return saved;
  }

  async getAll(): Promise<ProcessedBatchDTO[]> {
    return this.repo.find({ order: { createdAt: "DESC" } });
  }
  async registerSale(perfumeId: number, quantity: number): Promise<void> {
    const batch = await this.repo.findOne({ where: { id: perfumeId } });
    
    if (!batch) {
      throw new Error(`Batch ${perfumeId} not found`);
    }

    const available = batch.bottleCount - batch.soldCount;
    
    if (available < quantity) {
      throw new Error(
        `Insufficient bottles. Available: ${available}, requested: ${quantity}`
      );
    }

    batch.soldCount += quantity;
    await this.repo.save(batch);

    await this.audit.log(
      AuditLogType.INFO,
      `Prodaja: batchId=${perfumeId}, količina=${quantity}, preostalo=${batch.bottleCount - batch.soldCount}`
    );
  }
  async getById(id: number): Promise<ProcessedBatchDTO> {
    const batch = await this.repo.findOne({ where: { id } });
    if (!batch) throw new Error("Batch not found");
    return batch;
  }

  async getCatalog(): Promise<PerfumeDTO[]> {
    const batches = await this.repo.find({
      order: { createdAt: "DESC" },
    });

    const minPrice = 1500;
    const maxPrice = 2500;
    const step = 100;

    const priceByType: Record<string, number> = {};

    return batches.map((batch) => {
      let price = priceByType[batch.perfumeType];

      if (!price) {
        const steps = Math.floor((maxPrice - minPrice) / step) + 1;
        const rnd = Math.floor(Math.random() * steps);
        price = minPrice + rnd * step;
        priceByType[batch.perfumeType] = price;
      }
      const available = batch.bottleCount - batch.soldCount;
      return {
        id: batch.id,
        naziv: this.formatPerfumeName(batch.perfumeType),
        tip: this.determinePerfumeType(batch.perfumeType),
        netoMl: batch.bottleVolumeMl,
        serijskiBroj: `PP-2025-${batch.id}`,
        cena: price,
        dostupno: available,
      };
    });
  }

  private formatPerfumeName(type: string): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  private determinePerfumeType(
    type: string
  ): "PARFEM" | "KOLONJSKA_VODA" {
    const parfemTypes = [
      "ruza",
      "jasmin",
      "ljiljan",
      "lala",
      "vanila",
      "orhideja",
    ];

    return parfemTypes.includes(type.toLowerCase())
      ? "PARFEM"
      : "KOLONJSKA_VODA";
  }
}
