export type StartProcessingDTO = {
  perfumeType: string;
  bottleCount: number;
  bottleVolumeMl: 150 | 250;
};

export interface IProcessingAPI {
  startProcessing(data: StartProcessingDTO): Promise<any>;
  getProcessingBatches(): Promise<any[]>;
}
