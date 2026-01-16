import { PackageDTO } from "../DTOs/PackageDTO";

export interface IStorageService {
   sendPackages(brojAmbalaza: number, requestedPerfumeIds?: number[]): Promise<PackageDTO[]>;
  getPackagesPerShipment(): number;
  getTimePerPackage(): number;
}