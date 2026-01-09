import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IStorageService } from "../Domain/services/IStorageService";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { DistributionWarehouseService } from "./DistributionWarehouseService";
import { MagazineWarehouseService } from "./MagazineWarehouseService";

export class StorageServiceFactory {
    constructor(
        private readonly packageRepo: Repository<Package>,
        private readonly auditingService: IAuditingService 
    ) {}

    getService(userRole: string): IStorageService {
        const role = userRole.toUpperCase();

        switch (role) {
            case "SALES_MANAGER":
            case "ADMIN":
                return new DistributionWarehouseService(this.packageRepo, this.auditingService);
            case "SELLER":
                return new MagazineWarehouseService(this.packageRepo, this.auditingService);
            default:
                throw new Error(`Unsupported role for storage operations: ${userRole}`);
        }
    }
}