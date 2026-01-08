import { WarehouseDTO } from "../../models/storage/WarehouseDTO"; 
import { CreateWarehouseDTO } from "../../models/storage/CreateWarehouseDTO";
import { UpdateWarehouseDTO } from "../../models/storage/UpdateWarehouseDTO";
import { PackageDTO } from "../../models/storage/PackageDTO";
import { CreatePackageDTO } from "../../models/storage/CreatePackageDTO";
import { UpdatePackageDTO } from "../../models/storage/UpdatePackageDTO";
import { SendPackagesRequestDTO } from "../../models/storage/SendPackagesRequestDTO";
import { SendPackagesResponseDTO } from "../../models/storage/SendPackagesResponseDTO";
import { StorageInfoDTO } from "../../models/storage/StorageInfoDTO";
import { WarehouseCapacityDTO } from "../../models/storage/WarehouseCapacityDTO";


export interface IStorageAPI {
  // ==================== WAREHOUSE OPERATIONS ====================
  getAllWarehouses(token: string): Promise<WarehouseDTO[]>;
  getWarehouseById(token: string, id: number): Promise<WarehouseDTO>;
  createWarehouse(token: string, data: CreateWarehouseDTO): Promise<WarehouseDTO>;
  updateWarehouse(token: string, id: number, data: UpdateWarehouseDTO): Promise<WarehouseDTO>;
  deleteWarehouse(token: string, id: number): Promise<void>;
  getWarehouseCapacity(token: string, id: number): Promise<WarehouseCapacityDTO>;

  // ==================== PACKAGE OPERATIONS ====================
  getAllPackages(token: string): Promise<PackageDTO[]>;
  getPackageById(token: string, id: number): Promise<PackageDTO>;
  createPackage(token: string, data: CreatePackageDTO): Promise<PackageDTO>;
  updatePackage(token: string, id: number, data: UpdatePackageDTO): Promise<PackageDTO>;
  deletePackage(token: string, id: number): Promise<void>;
  getPackagesByStatus(token: string, status: string): Promise<PackageDTO[]>;
  getPackagesByWarehouse(token: string, warehouseId: number): Promise<PackageDTO[]>;

  // ==================== STORAGE SEND OPERATIONS ====================
  sendPackages(token: string, data: SendPackagesRequestDTO): Promise<SendPackagesResponseDTO>;
  getStorageInfo(token: string): Promise<StorageInfoDTO>;
}