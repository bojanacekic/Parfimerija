import { ProcessedPerfumeResult } from "../DTOs/ProcessedPerfumeResult";

export interface IProcessingService {
  processPerfume(
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ): Promise<ProcessedPerfumeResult>;
}
