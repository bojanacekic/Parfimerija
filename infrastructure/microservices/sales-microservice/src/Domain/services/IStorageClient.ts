// sales/src/Domain/services/IStorageClient.ts
import { StorageClientResponse } from "../types/StorageClientResponse";
import { SendPackagesResponseDTO } from "../DTOs/SendPackagesResponseDTO";
import { PackageDTO } from "../DTOs/PackageDTO";
import { PackageStatus } from "../enums/PackageStatus";

export interface IStorageClient {
  sendPackages(
    brojAmbalaza: number,
    userRole: string,
    requestedPerfumeIds?: number[]
  ): Promise<StorageClientResponse<SendPackagesResponseDTO>>;

  getPackagesByStatus(
    status: PackageStatus
  ): Promise<StorageClientResponse<PackageDTO[]>>;
}
