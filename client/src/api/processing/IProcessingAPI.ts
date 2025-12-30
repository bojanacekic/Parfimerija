export interface IProcessingAPI {
  processPerfume(
    token: string,
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ): Promise<any>;
}
