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
  constructor(private readonly audit: IAuditingService) {}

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
      `planted ${saved.plantType} (id=${saved.id}, oil=${saved.oilStrength})`
    );

    return saved;
  }

  async adjustOilStrength(data: AdjustOilStrengthDTO): Promise<PlantDTO> {
    if (!data?.plantID) throw new Error("plantId is required");
    if (data.percent < 0 || data.percent > 100)
      throw new Error("percent must be 0–100");

    const plant = await this.repo().findOne({ where: { id: data.plantID } });

    if (!plant) throw new Error("Plant not found");
    if (plant.status !== PlantStatus.PLANTED)
      throw new Error("Plant is not PLANTED");

    const old = plant.oilStrength;
    plant.oilStrength = Math.round(old * (data.percent / 100) * 100) / 100;

    const saved = await this.repo().save(plant);

    await this.audit.log(
      AuditLogType.INFO,
      `adjusted ${old} → ${saved.oilStrength} (${data.percent}%)`
    );

    return saved;
  }
  

  async harvest(data: HarvestDTO): Promise<{ harvested: number }> {
    if (!data?.plantType?.trim())
      throw new Error("plantType is required");

    if (!data.quantity || data.quantity <= 0)
      throw new Error("quantity must be > 0");

    const repo = this.repo();

    const available = await repo.find({
      where: {
        plantType: data.plantType.trim(),
        status: PlantStatus.PLANTED,
      },
      order: { createdAt: "ASC" },
    });

    let harvestedCount = 0;

    const toHarvest = available.slice(0, data.quantity);
    for (const plant of toHarvest) {
      plant.status = PlantStatus.HARVESTED;
      harvestedCount++;
    }

    if (toHarvest.length > 0) {
      await repo.save(toHarvest);
    }

    const missing = data.quantity - harvestedCount;

    if (missing > 0) {
      for (let i = 0; i < missing; i++) {
        const newPlant = repo.create({
          plantType: data.plantType.trim(),
          oilStrength: this.randomOil(),
          status: PlantStatus.PLANTED,
        });

        await repo.save(newPlant);

        await this.audit.log(
          AuditLogType.INFO,
          `auto-planted ${data.plantType} because of shortage`
        );
      }
    }

    
    await this.audit.log(
      AuditLogType.INFO,
      `harvested ${harvestedCount}/${data.quantity} (${data.plantType})`
    );

    return { harvested: harvestedCount };
  }
  async plantAndAdjust(
  plantType: string,
  percent: number
): Promise<PlantDTO> {

  if (!plantType?.trim())
    throw new Error("plantType is required");

  if (percent < 0 || percent > 100)
    throw new Error("percent must be 0–100");

  const plant = this.repo().create({
    plantType: plantType.trim(),
    oilStrength: this.randomOil(),
    status: PlantStatus.PLANTED,
  });

  const saved = await this.repo().save(plant);

  const old = saved.oilStrength;
  saved.oilStrength = Math.round(old * (percent / 100) * 100) / 100;

  const updated = await this.repo().save(saved);

  await this.audit.log(
    AuditLogType.INFO,
    `auto-balance: exceeded=${percent}% → new=${updated.oilStrength}`
  );

  return updated;
}

}
