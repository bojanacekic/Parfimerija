import { ProcessedBatchDTO } from "../DTOs/ProcessedBatchDTO";
import { StartProcessingDTO } from "../DTOs/StartProcessingDTO";

export interface IProcessingService{
    start(data: StartProcessingDTO): Promise<ProcessedBatchDTO>;
    getAll(): Promise<ProcessedBatchDTO[]>;
    getById(id: number): Promise<ProcessedBatchDTO>;
}