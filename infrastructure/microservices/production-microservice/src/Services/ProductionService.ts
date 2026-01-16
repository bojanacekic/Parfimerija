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
    const plant = this.repo().create({
      plantType: data.plantType.trim(),
      oilStrength: this.randomOil(),
      status: PlantStatus.PLANTED,
    });

    const originalOil = plant.oilStrength;

    if (plant.oilStrength > 4.0) {
      const overflow = plant.oilStrength - 4.0;
      const factor = overflow;

      plant.oilStrength =
        Math.round(plant.oilStrength * factor * 100) / 100;

      await this.audit.log(
        AuditLogType.INFO,
        `auto-balance (${plant.plantType}): ${originalOil} → ${plant.oilStrength} (${Math.round(
          factor * 100
        )}%)`
      );
    }

    const saved = await this.repo().save(plant);

    await this.audit.log(
      AuditLogType.INFO,
      `zasađeno ${saved.plantType} (id=${saved.id}, ulje=${saved.oilStrength})`
    );

    return saved;
  }

  async adjustOilStrength(data: AdjustOilStrengthDTO): Promise<PlantDTO> {
    const plant = await this.repo().findOne({ where: { id: data.plantID } });
    if (!plant) throw new Error("Plant not found");

    const old = plant.oilStrength;
    const percent = data.percent;

    if (percent === 100) {
      plant.oilStrength = old;
    } else if (percent > 100) {
      const inc = percent - 100;
      plant.oilStrength =
        Math.round((old + (old * inc) / 100) * 100) / 100;
    } else {
      const dec = 100 - percent;
      plant.oilStrength =
        Math.round((old - (old * dec) / 100) * 100) / 100;
    }

    const saved = await this.repo().save(plant);

    await this.audit.log(
      AuditLogType.INFO,
      `preradjeno ${old} → ${saved.oilStrength} (${data.percent}%)`
    );

    return saved;
  }

  async harvest(data: HarvestDTO): Promise<{ harvested: number }> {
    const repo = this.repo();

    let available = await repo.find({
      where: {
        plantType: data.plantType.trim(),
        status: PlantStatus.PLANTED,
      },
      order: { createdAt: "ASC" },
    });

    const missing = Math.max(0, data.quantity - available.length);

    for (let i = 0; i < missing; i++) {
      await this.plant({ plantType: data.plantType.trim() });
    }

    const toHarvest = await repo.find({
      where: {
        plantType: data.plantType.trim(),
        status: PlantStatus.PLANTED,
      },
      order: { createdAt: "ASC" },
      take: data.quantity,
    });

    for (const plant of toHarvest) {
      plant.status = PlantStatus.HARVESTED;
    }

    await repo.save(toHarvest);

    await this.audit.log(
      AuditLogType.INFO,
      `sažetak berbe (${data.plantType}): zatraženo=${data.quantity}, ubrano=${toHarvest.length}, automatski_zasađeno=${missing}`
    );

    return { harvested: toHarvest.length };
  }

  async plantAndAdjust(
    plantType: string,
    processedOilStrength: number
  ): Promise<PlantDTO> {
    const overflow = processedOilStrength - 4.0;
    const factor = overflow;

    const plant = this.repo().create({
      plantType: plantType.trim(),
      oilStrength: this.randomOil(),
      status: PlantStatus.PLANTED,
    });

    const originalOil = plant.oilStrength;

    plant.oilStrength =
      Math.round(originalOil * factor * 100) / 100;

    const saved = await this.repo().save(plant);

    await this.audit.log(
      AuditLogType.INFO,
      `auto-balance (${plantType}): processed=${processedOilStrength}, ${originalOil} → ${saved.oilStrength} (${Math.round(
        factor * 100
      )}%)`
    );

    return saved;
  }
}
