import { ProcessedBatchDTO } from "../DTOs/ProcessedBatchDTO";
import { StartProcessingDTO } from "../DTOs/StartProcessingDTO";
import { PerfumeDTO } from "../DTOs/PerfumeDTO";

export interface IProcessingService{
    start(data: StartProcessingDTO): Promise<ProcessedBatchDTO>;
    getAll(): Promise<ProcessedBatchDTO[]>;
    getById(id: number): Promise<ProcessedBatchDTO>;



  getAll(): Promise<ProcessedBatchDTO[]>;
  getById(id: number): Promise<ProcessedBatchDTO>;
  start(data: StartProcessingDTO): Promise<ProcessedBatchDTO>;
  registerSale(perfumeId: number, quantity: number): Promise<void>;
  getCatalog(): Promise<PerfumeDTO[]>;
}