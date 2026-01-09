import { CreatePackageDTO } from "../DTOs/CreatePackageDTO";
import { UpdatePackageDTO } from "../DTOs/UpdatePackageDTO";
import { PackageDTO } from "../DTOs/PackageDTO";
import { PackageStatus } from "../enums/PackageStatus";

export interface IPackageService {
    getAll(): Promise<PackageDTO[]>;
    getById(id: number): Promise<PackageDTO>;
    create(data: CreatePackageDTO): Promise<PackageDTO>;
    update(id: number, data: UpdatePackageDTO): Promise<PackageDTO>;
    delete(id: number): Promise<void>;
    getByStatus(status: PackageStatus): Promise<PackageDTO[]>;
    getByWarehouse(warehouseId: number): Promise<PackageDTO[]>;
}