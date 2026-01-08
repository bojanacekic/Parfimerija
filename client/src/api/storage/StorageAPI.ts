import axios, { AxiosInstance } from "axios";
import { IStorageAPI } from "./IStorageAPI";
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

export class StorageAPI implements IStorageAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ==================== WAREHOUSE OPERATIONS ====================

  async getAllWarehouses(token: string): Promise<WarehouseDTO[]> {
    return (
      await this.axiosInstance.get("/storage/warehouses", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getWarehouseById(token: string, id: number): Promise<WarehouseDTO> {
    return (
      await this.axiosInstance.get(`/storage/warehouses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async createWarehouse(token: string, data: CreateWarehouseDTO): Promise<WarehouseDTO> {
    return (
      await this.axiosInstance.post("/storage/warehouses", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async updateWarehouse(token: string, id: number, data: UpdateWarehouseDTO): Promise<WarehouseDTO> {
    return (
      await this.axiosInstance.put(`/storage/warehouses/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async deleteWarehouse(token: string, id: number): Promise<void> {
    await this.axiosInstance.delete(`/storage/warehouses/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getWarehouseCapacity(token: string, id: number): Promise<WarehouseCapacityDTO> {
    return (
      await this.axiosInstance.get(`/storage/warehouses/${id}/capacity`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  // ==================== PACKAGE OPERATIONS ====================

  async getAllPackages(token: string): Promise<PackageDTO[]> {
    return (
      await this.axiosInstance.get("/storage/packages", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getPackageById(token: string, id: number): Promise<PackageDTO> {
    return (
      await this.axiosInstance.get(`/storage/packages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async createPackage(token: string, data: CreatePackageDTO): Promise<PackageDTO> {
    return (
      await this.axiosInstance.post("/storage/packages", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async updatePackage(token: string, id: number, data: UpdatePackageDTO): Promise<PackageDTO> {
    return (
      await this.axiosInstance.put(`/storage/packages/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async deletePackage(token: string, id: number): Promise<void> {
    await this.axiosInstance.delete(`/storage/packages/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getPackagesByStatus(token: string, status: string): Promise<PackageDTO[]> {
    return (
      await this.axiosInstance.get(`/storage/packages/status/${status}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getPackagesByWarehouse(token: string, warehouseId: number): Promise<PackageDTO[]> {
    return (
      await this.axiosInstance.get(`/storage/packages/warehouse/${warehouseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  // ==================== STORAGE SEND OPERATIONS ====================

  async sendPackages(token: string, data: SendPackagesRequestDTO): Promise<SendPackagesResponseDTO> {
    return (
      await this.axiosInstance.post("/storage/send", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getStorageInfo(token: string): Promise<StorageInfoDTO> {
    return (
      await this.axiosInstance.get("/storage/info", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }
}