import { PerfumeDTO, PerfumeType } from "../Domain/DTOs/PerfumeDTO";
import { ICatalogService } from "../Domain/services/ICatalogService";
import { IProcessingClient } from "../Domain/services/IProcessingClient";
import { Db } from "../Database/DbConnectionPool";
import { CachedCatalogItem } from "../Domain/models/CachedCatalogItem";

export class CatalogService implements ICatalogService {
  private memoryCache: PerfumeDTO[] = [];
  private lastFetchTime = 0;
  private readonly CACHE_TTL = 60000; // 60 seconds

  constructor(private readonly processingClient: IProcessingClient) {}

  async getCatalog(): Promise<PerfumeDTO[]> {
    const now = Date.now();

    
    if (this.memoryCache.length > 0 && now - this.lastFetchTime < this.CACHE_TTL) {
      console.log("[CatalogService] Returning memory cached catalog");
      return this.memoryCache;
    }

    
    if (Db.isInitialized) {
      try {
        const dbCache = await Db.getRepository(CachedCatalogItem)
          .find({ order: { lastSyncedAt: "DESC" } });

        if (dbCache.length > 0) {
          const latestSync = dbCache[0].lastSyncedAt;
          if (latestSync) {
            const ageMs = now - latestSync.getTime();
            if (ageMs < this.CACHE_TTL) {
              console.log("[CatalogService] Returning DB cached catalog");
              this.memoryCache = dbCache.map(this.toPerfumeDTO);
              this.lastFetchTime = now;
              return this.memoryCache;
            }
          }
        }
      } catch (err) {
        console.error("[CatalogService] DB cache read error:", err);
      }
    }

    
    

    const result = await this.processingClient.getCatalog();

    if (!result.success || !result.data) {
      console.error("[CatalogService] Failed to fetch catalog:", result.message);

     
      if (Db.isInitialized) {
        try {
          const dbCache = await Db.getRepository(CachedCatalogItem).find();
          if (dbCache.length > 0) {
            console.log("[CatalogService] Using stale DB cache as fallback");
            return dbCache.map(this.toPerfumeDTO);
          }
        } catch (err) {
          console.error("[CatalogService] Fallback DB read error:", err);
        }
      }

      return this.memoryCache.length > 0 ? this.memoryCache : [];
    }

    
    this.memoryCache = result.data;
    this.lastFetchTime = now;

    
    if (Db.isInitialized) {
      try {
        const repo = Db.getRepository(CachedCatalogItem);
        await repo.clear(); 

        const cacheItems = result.data.map((p) => {
          const item = new CachedCatalogItem();
          item.parfemId = p.id;
          item.naziv = p.naziv;
          item.tip = p.tip;
          item.netoMl = p.netoMl;
          item.serijskiBroj = p.serijskiBroj;
          item.cena = p.cena;
          item.dostupno = p.dostupno;
          item.lastSyncedAt = new Date();
          return item;
        });

        if (cacheItems.length > 0) {
          await repo.save(cacheItems);
          console.log("[CatalogService] Saved to DB cache");
        }
      } catch (err) {
        console.error("[CatalogService] DB cache save error:", err);
      }
    }

    return this.memoryCache;
  }

  async refreshCatalog(): Promise<PerfumeDTO[]> {
    this.memoryCache = [];
    this.lastFetchTime = 0;

    if (Db.isInitialized) {
      try {
        await Db.getRepository(CachedCatalogItem).clear();
      } catch (err) {
        console.error("[CatalogService] DB cache clear error:", err);
      }
    }

    return this.getCatalog();
  }

  async getPerfumeById(id: number): Promise<PerfumeDTO | null> {
    const catalog = await this.getCatalog();
    return catalog.find((p) => p.id === id) || null;
  }

  private toPerfumeDTO(item: CachedCatalogItem): PerfumeDTO {
    return {
      id: item.parfemId,
      naziv: item.naziv,
      tip: item.tip as PerfumeType,
      netoMl: item.netoMl,
      serijskiBroj: item.serijskiBroj,
      cena: item.cena,
      dostupno: item.dostupno,
    };
  }
}
