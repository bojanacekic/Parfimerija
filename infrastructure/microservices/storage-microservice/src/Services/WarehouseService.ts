import { Repository } from "typeorm";
import { Warehouse } from "../Domain/models/Warehouse";
import { IWarehouseService } from "../Domain/services/IWarehouseService";
import { CreateWarehouseDTO } from "../Domain/DTOs/CreateWarehouseDTO";
import { UpdateWarehouseDTO } from "../Domain/DTOs/UpdateWarehouseDTO";
import { WarehouseDTO } from "../Domain/DTOs/WarehouseDTO";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { AuditHelper } from "../Domain/helpers/AuditHelper";

export class WarehouseService implements IWarehouseService {
    private auditHelper: AuditHelper;

    constructor(private readonly repo: Repository<Warehouse>) {
        this.auditHelper = new AuditHelper();
    }

    async getAll(): Promise<WarehouseDTO[]> {
        return this.repo.find({ relations: ["ambalaze"] });
    }

    async getById(id: number): Promise<WarehouseDTO> {
        const warehouse = await this.repo.findOne({ 
            where: { id }, 
            relations: ["ambalaze"] 
        });
        if (!warehouse) {
            await this.auditHelper.log(AuditLogType.ERROR, `Skladište sa ID ${id} nije pronađeno`);
            throw new Error("Warehouse not found");
        }
        return warehouse;
    }

    async create(data: CreateWarehouseDTO): Promise<WarehouseDTO> {
        const warehouse = this.repo.create(data);
        const saved = await this.repo.save(warehouse);
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Kreirano novo skladište: ${saved.naziv} (ID: ${saved.id})`
        );
        return saved;
    }

    async update(id: number, data: UpdateWarehouseDTO): Promise<WarehouseDTO> {
        const warehouse = await this.getById(id);
        Object.assign(warehouse, data);
        const updated = await this.repo.save(warehouse);
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Ažurirano skladište: ${updated.naziv} (ID: ${updated.id})`
        );
        return updated;
    }

    async delete(id: number): Promise<void> {
        const warehouse = await this.getById(id);
        const result = await this.repo.delete(id);
        if (!result.affected) {
            await this.auditHelper.log(AuditLogType.ERROR, `Brisanje skladišta ID ${id} nije uspelo`);
            throw new Error("Warehouse not found");
        }
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Obrisano skladište: ${warehouse.naziv} (ID: ${id})`
        );
    }

    async getAvailableCapacity(id: number): Promise<number> {
        const warehouse = await this.repo.findOne({
            where: { id },
            relations: ["ambalaze"]
        });
        if (!warehouse) throw new Error("Warehouse not found");
        
        const used = warehouse.ambalaze?.length || 0;
        return warehouse.maksimalanBrojAmbalaza - used;
    }
}