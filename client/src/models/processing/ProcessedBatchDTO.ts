export interface ProcessedBatchDTO{
    id: number;
    perfumeType: string;
    bottleCount: number;
    bottleVolumeMl: number;
    totalMl: number;
    plantsNeeded: number;
    soldCount: number;
    createdAt: Date;
}