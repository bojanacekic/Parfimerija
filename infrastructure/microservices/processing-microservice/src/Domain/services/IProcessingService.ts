import { ProcessedBatchDTO } from "../DTOs/ProcessedBatchDTO";
import { StartProcessingDTO } from "../DTOs/StartProcessingDTO";
import { PerfumeDTO } from "../DTOs/PerfumeDTO";

export interface IProcessingService{
    start(data: StartProcessingDTO): Promise<ProcessedBatchDTO>;
    getAll(): Promise<ProcessedBatchDTO[]>;
    getById(id: number): Promise<ProcessedBatchDTO>;
}

export interface IProcessingService {
  getAll(): Promise<ProcessedBatchDTO[]>;
  getById(id: number): Promise<ProcessedBatchDTO>;
  start(dto: any): Promise<any>;
  
  getCatalog(): Promise<PerfumeDTO[]>;
}