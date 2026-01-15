import { AppDataSource } from "../Database/DbConnectionPool";
import { Plant } from "../Domain/models/Plant";
import { IProductionService } from "../Domain/services/IProductionService";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { PlantCreateDTO } from "../Domain/DTOs/PlantCreateDTO";
import { AdjustOilStrengthDTO } from "../Domain/DTOs/AdjustOilStrengthDTO";
import { HarvestDTO } from "../Domain/DTOs/HarvestDTO";
import { PlantDTO } from "../Domain/DTOs/PlantDTO";
import { PlantStatus } from "../Domain/enums/PlantStatus";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class ProductionService implements IProductionService {
  constructor(private readonly audit: IAuditingService) { }

  private repo() {
    return AppDataSource.getRepository(Plant);
  }

  private randomOil(): number {
    return Math.round((1 + Math.random() * 4) * 100) / 100;
  }

  async getAllPlants(): Promise<PlantDTO[]> {
    return this.repo().find({ order: { createdAt: "DESC" } });
  }

  async plant(data: PlantCreateDTO): Promise<PlantDTO> {
    try {
      if (!data?.plantType?.trim()) {
        throw new Error("plantType is required");
      }

      const plant = this.repo().create({
        plantType: data.plantType.trim(),
        oilStrength: this.randomOil(),
        status: PlantStatus.PLANTED,
      });

      const saved = await this.repo().save(plant);

      await this.audit.log(
        AuditLogType.INFO,
        `zasađeno ${saved.plantType} (id=${saved.id}, ulje=${saved.oilStrength})`
      );

      return saved;
    } catch (e) {
      const message = e instanceof Error ? e.message : "plant failed";
      await this.audit.log(AuditLogType.ERROR, `plant failed: ${message}`);
      throw new Error(message);
    }
  }

  async adjustOilStrength(data: AdjustOilStrengthDTO): Promise<PlantDTO> {
    try {
      if (!data?.plantID) throw new Error("plantId is required");
      if (data.percent < 0)
        throw new Error("percent must be > 0");

      const plant = await this.repo().findOne({ where: { id: data.plantID } });

      if (!plant) throw new Error("Plant not found");
      if (plant.status !== PlantStatus.PLANTED)
        throw new Error("Plant is not PLANTED");

      const old = plant.oilStrength;
      if (data.percent < 100) {
        plant.oilStrength = Math.round(old * (1 - data.percent / 100) * 100) / 100;
      } else if (data.percent > 100) {
        const inc = data.percent - 100
        plant.oilStrength = Math.round(old * (1 + inc / 100) * 100) / 100;
      }
      const saved = await this.repo().save(plant);

      await this.audit.log(
        AuditLogType.INFO,
        `preradjeno ${old} → ${saved.oilStrength} (${data.percent}%)`
      );

      return saved;
    } catch (e) {
      const message = e instanceof Error ? e.message : "adjust failed";
      await this.audit.log(AuditLogType.ERROR, `adjust failed: ${message}`);
      throw new Error(message);
    }
  }

  async harvest(data: HarvestDTO): Promise<{ harvested: number }> {
    try {
      if (!data?.plantType?.trim())
        throw new Error("plantType is required");

      if (!data.quantity || data.quantity <= 0)
        throw new Error("quantity must be > 0");

      const repo = this.repo();

      let available = await repo.find({
        where: {
          plantType: data.plantType.trim(),
          status: PlantStatus.PLANTED,
        },
        order: { createdAt: "ASC" },
      });

      const availableCount = available.length;

      const missing = Math.max(0, data.quantity - availableCount);

      if (missing > 0) {
        for (let i = 0; i < missing; i++) {
          await repo.save(
            repo.create({
              plantType: data.plantType.trim(),
              oilStrength: this.randomOil(),
              status: PlantStatus.PLANTED,
            })
          );
        }
      }

      const readyToHarvest = await repo.find({
        where: {
          plantType: data.plantType.trim(),
          status: PlantStatus.PLANTED,
        },
        order: { createdAt: "ASC" },
        take: data.quantity,
      });

      for (const plant of readyToHarvest) {
        plant.status = PlantStatus.HARVESTED;
      }

      if (readyToHarvest.length > 0) {
        await repo.save(readyToHarvest);
      }

      await this.audit.log(
        AuditLogType.INFO,
        `sažetak berbe (${data.plantType}): zatraženo=${data.quantity}, ubrano=${readyToHarvest.length}, automatski_zasađeno=${missing}`
      );

      return { harvested: readyToHarvest.length };
    } catch (e) {
      const message = e instanceof Error ? e.message : "harvest failed";
      await this.audit.log(AuditLogType.ERROR, `harvest failed: ${message}`);
      throw new Error(message);
    }
  }

  async plantAndAdjust(
    plantType: string,
    processedOilStrength: number
  ): Promise<PlantDTO> {
    try {
      if (!plantType?.trim()) {
        throw new Error("plantType is required");
      }

      if (typeof processedOilStrength !== "number") {
        throw new Error("processedOilStrength must be a number");
      }

      const LIMIT = 4.0;

      if (processedOilStrength <= LIMIT) {
        throw new Error("Oil strength is not above allowed limit");
      }

      const excess = processedOilStrength - LIMIT;
      const percent = Math.round(excess * 100);
      const reductionPercent = Math.min(Math.max(percent, 0), 100);

      const plant = this.repo().create({
        plantType: plantType.trim(),
        oilStrength: this.randomOil(),
        status: PlantStatus.PLANTED,
      });

      const saved = await this.repo().save(plant);

      const originalOil = saved.oilStrength;

      saved.oilStrength = Math.round(
        originalOil * (reductionPercent / 100) * 100
      ) / 100;

      const updated = await this.repo().save(saved);

      if (updated.oilStrength < originalOil) {
        await this.audit.log(
          AuditLogType.INFO,
          `auto-balance (${plantType}): processed=${processedOilStrength}, reducedTo=${reductionPercent}% | newPlant=${updated.id} ${originalOil}→${updated.oilStrength}`
        );
      }


      return updated;
    } catch (e) {
      const message = e instanceof Error ? e.message : "auto-balance failed";
      await this.audit.log(
        AuditLogType.ERROR,
        `auto-balance failed: ${message}`
      );
      throw new Error(message);
    }
  }
}

