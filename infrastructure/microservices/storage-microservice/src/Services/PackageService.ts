import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IPackageService } from "../Domain/services/IPackageService";
import { CreatePackageDTO } from "../Domain/DTOs/CreatePackageDTO";
import { UpdatePackageDTO } from "../Domain/DTOs/UpdatePackageDTO";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { AuditHelper } from "../Domain/helpers/AuditHelper";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class PackageService implements IPackageService {
    private auditHelper: AuditHelper;

    constructor(private readonly repo: Repository<Package>) {
        this.auditHelper = new AuditHelper();
    }

    async getAll(): Promise<PackageDTO[]> {
        return this.repo.find({ relations: ["warehouse"] });
    }

    async getById(id: number): Promise<PackageDTO> {
        const pkg = await this.repo.findOne({ 
            where: { id }, 
            relations: ["warehouse"] 
        });
        if (!pkg) {
            await this.auditHelper.log(AuditLogType.ERROR, `Ambalaža sa ID ${id} nije pronađena`);
            throw new Error("Package not found");
        }
        return pkg;
    }

    async create(data: CreatePackageDTO): Promise<PackageDTO> {
        const pkg = this.repo.create(data);
        const saved = await this.repo.save(pkg);
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Kreirana nova ambalaža: ${saved.naziv} (ID: ${saved.id})`
        );
        return saved;
    }

    async update(id: number, data: UpdatePackageDTO): Promise<PackageDTO> {
        const pkg = await this.getById(id);
        Object.assign(pkg, data);
        const updated = await this.repo.save(pkg);
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Ažurirana ambalaža: ${updated.naziv} (ID: ${updated.id})`
        );
        return updated;
    }

    async delete(id: number): Promise<void> {
        const pkg = await this.getById(id);
        const result = await this.repo.delete(id);
        if (!result.affected) {
            await this.auditHelper.log(AuditLogType.ERROR, `Brisanje ambalaže ID ${id} nije uspelo`);
            throw new Error("Package not found");
        }
        await this.auditHelper.log(
            AuditLogType.INFO, 
            `Obrisana ambalaža: ${pkg.naziv} (ID: ${id})`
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