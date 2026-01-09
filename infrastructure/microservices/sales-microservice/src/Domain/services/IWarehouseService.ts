import { CreateWarehouseDTO } from "../DTOs/CreateWarehouseDTO";
import { UpdateWarehouseDTO } from "../DTOs/UpdateWarehouseDTO";
import { WarehouseDTO } from "../DTOs/WarehouseDTO";

export interface IWarehouseService {
    getAll(): Promise<WarehouseDTO[]>;
    getById(id: number): Promise<WarehouseDTO>;
    create(data: CreateWarehouseDTO): Promise<WarehouseDTO>;
    update(id: number, data: UpdateWarehouseDTO): Promise<WarehouseDTO>;
    delete(id: number): Promise<void>;
    getAvailableCapacity(id: number): Promise<number>;
}