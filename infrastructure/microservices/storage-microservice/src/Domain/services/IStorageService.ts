import { PackageDTO } from "../DTOs/PackageDTO";

export interface IStorageService {
    sendPackages(brojAmbalaza: number): Promise<PackageDTO[]>;
    getPackagesPerShipment(): number;
    getTimePerPackage(): number;
}