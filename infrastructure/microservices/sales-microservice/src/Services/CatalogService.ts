import { ProcessingClient } from "./ProccessingClient";
import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO";

export class CatalogService {
  private cache: PerfumeDTO[] = [];
  private lastFetchTime = 0;
  private readonly CACHE_TTL = 60000;

  constructor(private readonly processingClient: ProcessingClient) {}

  /*async getCatalog(): Promise<PerfumeDTO[]> {
    const now = Date.now();

    if (this.cache.length > 0 && now - this.lastFetchTime < this.CACHE_TTL) {
      console.log("[CatalogService] Returning cached catalog");
      return this.cache;
    }

    console.log("[CatalogService] Fetching fresh catalog from Processing service");
    const result = await this.processingClient.getCatalog();

    if (!result.success || !result.data) {
      console.error("[CatalogService] Failed to fetch catalog:", result.message);
      return this.cache.length > 0 ? this.cache : [];
    }

    this.cache = result.data;
    this.lastFetchTime = now;

    return this.cache;
  }*/

  async getCatalog(): Promise<PerfumeDTO[]> {
  const now = Date.now();

  if (this.cache.length > 0 && now - this.lastFetchTime < this.CACHE_TTL) {
    console.log("[CatalogService] Returning cached catalog");
    return this.cache;
  }

  console.log("[CatalogService] Fetching fresh catalog from Processing service");
  console.log("[CatalogService] URL:", this.processingClient); // 👈 DODAJ OVO
  
  const result = await this.processingClient.getCatalog();
  
  console.log("[CatalogService] Result:", JSON.stringify(result, null, 2)); // 👈 DODAJ OVO

  if (!result.success || !result.data) {
    console.error("[CatalogService] Failed to fetch catalog:", result.message);
    return this.cache.length > 0 ? this.cache : [];
  }

  this.cache = result.data;
  this.lastFetchTime = now;

  return this.cache;
}

  async refreshCatalog(): Promise<PerfumeDTO[]> {
    this.cache = [];
    this.lastFetchTime = 0;
    return this.getCatalog();
  }

  async getPerfumeById(id: number): Promise<PerfumeDTO | null> {
    const catalog = await this.getCatalog();
    return catalog.find(p => p.id === id) || null;
  }
}
