import { PerfumeDTO } from "../DTOs/PerfumeDTO";
import { ProcessingClientResponse } from "../types/ProcessingClientResponse";

export interface IProcessingClient {
  getCatalog(): Promise<ProcessingClientResponse<PerfumeDTO[]>>;
  getPerfumeById(id: number): Promise<ProcessingClientResponse<PerfumeDTO>>;
}