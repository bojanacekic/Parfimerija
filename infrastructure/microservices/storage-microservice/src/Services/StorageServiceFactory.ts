import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IStorageService } from "../Domain/services/IStorageService";
import { DistributionWarehouseService } from "./DistributionWarehouseService";
import { MagazineWarehouseService } from "./MagazineWarehouseService";

export class StorageServiceFactory {
    constructor(private readonly packageRepo: Repository<Package>) {}

    getService(userRole: string): IStorageService {
        const role = userRole.toUpperCase();

        switch (role) {
            case "SALES_MANAGER":
                return new DistributionWarehouseService(this.packageRepo);
            case "ADMIN":
                return new DistributionWarehouseService(this.packageRepo);
            case "SELLER":
                return new MagazineWarehouseService(this.packageRepo);
            default:
                throw new Error(`Unsupported role for storage operations: ${userRole}`);
        }
    }
}