import { PerfumeDTO } from "../DTOs/PerfumeDTO";

export interface ICatalogService {
  getCatalog(): Promise<PerfumeDTO[]>;
  refreshCatalog(): Promise<PerfumeDTO[]>;
  getPerfumeById(id: number): Promise<PerfumeDTO | null>;
}