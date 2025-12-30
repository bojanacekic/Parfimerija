export interface IProcessingAPI {
  processPerfume(
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ): Promise<any>;
}
