import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";
import { StartProcessingDTO } from "../../models/processing/StartProcessingDTO";

export interface IProcessingAPI {
  startProcessing(token: string, data: StartProcessingDTO): Promise<ProcessedBatchDTO>;
  getBatches(token: string): Promise<ProcessedBatchDTO[]>;
}