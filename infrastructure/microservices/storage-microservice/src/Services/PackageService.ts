import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IPackageService } from "../Domain/services/IPackageService";
import { CreatePackageDTO } from "../Domain/DTOs/CreatePackageDTO";
import { UpdatePackageDTO } from "../Domain/DTOs/UpdatePackageDTO";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class PackageService implements IPackageService {
    constructor(
        private readonly repo: Repository<Package>,
        private readonly auditingService: IAuditingService
    ) { }

    async getAll(): Promise<PackageDTO[]> {
        return this.repo.find({ relations: ["warehouse"] });
    }

    async getById(id: number): Promise<PackageDTO> {
        const pkg = await this.repo.findOne({
            where: { id },
            relations: ["warehouse"]
        });
        if (!pkg) {
            await this.auditingService.log(AuditLogType.ERROR, `[STORAGE] Ambalaža sa ID ${id} nije pronađena`);
            throw new Error("Ambalaža nije pronađena");
        }
        return pkg;
    }

    async create(data: CreatePackageDTO): Promise<PackageDTO> {
        const parfemiIds = Array.from(
            { length: data.quantity },
            () => data.parfemiId
        );

        const pkg = this.repo.create({
            naziv: data.naziv,
            adresaPosiljaoca: data.adresaPosiljaoca,
            skladisteId: data.skladisteId,
            parfemiIds: JSON.stringify(parfemiIds),
            status: data.status ?? PackageStatus.SPAKOVAN
        });

        const saved = await this.repo.save(pkg);

        await this.auditingService.log(
            AuditLogType.INFO,
            `[STORAGE] Kreirana ambalaža ${saved.id} sa ${parfemiIds.length} parfema`
        );

        return saved;
    }


    async update(id: number, data: UpdatePackageDTO): Promise<PackageDTO> {
        const pkg = await this.getById(id);
        Object.assign(pkg, data);
        const updated = await this.repo.save(pkg);
        await this.auditingService.log(
            AuditLogType.INFO,
            `[STORAGE] Ažurirana ambalaža: ${updated.naziv} (ID: ${updated.id})`
        );
        return updated;
    }

    async delete(id: number): Promise<void> {
        const pkg = await this.getById(id);
        const result = await this.repo.delete(id);
        if (!result.affected) {
            await this.auditingService.log(AuditLogType.ERROR, `[STORAGE] Brisanje ambalaže ID ${id} nije uspelo`);
            throw new Error("Ambalaža nije pronađena");
        }
        await this.auditingService.log(
            AuditLogType.INFO,
            `[STORAGE] Obrisana ambalaža: ${pkg.naziv} (ID: ${id})`
        );
    }

    async getByStatus(status: PackageStatus): Promise<PackageDTO[]> {
        return this.repo.find({
            where: { status },
            relations: ["warehouse"]
        });
    }

    async getByWarehouse(warehouseId: number): Promise<PackageDTO[]> {
        return this.repo.find({
            where: { skladisteId: warehouseId },
            relations: ["warehouse"]
        });
    }
}