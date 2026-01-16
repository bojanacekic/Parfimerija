import { PerfumeDTO, PerfumeType } from "../Domain/DTOs/PerfumeDTO";
import { ICatalogService } from "../Domain/services/ICatalogService";
import { IProcessingClient } from "../Domain/services/IProcessingClient";
import { IStorageClient } from "../Domain/services/IStorageClient";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { Db } from "../Database/DbConnectionPool";
import { CachedCatalogItem } from "../Domain/models/CachedCatalogItem";

export class CatalogService implements ICatalogService {
  private memoryCache: PerfumeDTO[] = [];
  private lastFetchTime = 0;
  private readonly CACHE_TTL = 100;

  constructor(
    private readonly processingClient: IProcessingClient,
    private readonly storageClient: IStorageClient
  ) {}

  async getCatalog(): Promise<PerfumeDTO[]> {
    const now = Date.now();

    if (this.memoryCache.length > 0 && now - this.lastFetchTime < this.CACHE_TTL) {
      return this.memoryCache;
    }

    const processingRes = await this.processingClient.getCatalog();
    if (!processingRes.success || !processingRes.data) {
      return this.memoryCache;
    }

    const packagedRes = await this.storageClient.getPackagesByStatus(
      PackageStatus.SPAKOVAN
    );

   const bottleCountByKey = new Map<string, number>();

if (packagedRes.success && packagedRes.data) {
  for (const pkg of packagedRes.data) {
    const ids = this.parseParfemiIds(pkg.parfemiIds);

    for (const id of ids) {
      const p = processingRes.data.find(x => x.id === id);
      if (!p) continue;

      const key = this.normalizeKey(`${p.naziv}|${p.tip}|${p.netoMl}`);

        bottleCountByKey.set(
          key,
          (bottleCountByKey.get(key) ?? 0) + (p.dostupno ?? 0)
        );
            }
  }
}
  
    const grouped = new Map<string, PerfumeDTO>();
    
for (const p of processingRes.data) {
  const key = this.normalizeKey(`${p.naziv}|${p.tip}|${p.netoMl}`);

  const dostupno = bottleCountByKey.get(key) ?? 0;

  if (!grouped.has(key)) {
    grouped.set(key, {
      id: p.id,
      naziv: p.naziv,
      tip: p.tip as PerfumeType,
      netoMl: p.netoMl,
      serijskiBroj: p.serijskiBroj,
      cena: p.cena,
      dostupno, 
    });
  }
}

    const computed = Array.from(grouped.values());

    this.memoryCache = computed;
    this.lastFetchTime = now;

    if (Db.isInitialized) {
      try {
        const repo = Db.getRepository(CachedCatalogItem);
        await repo.clear();

        const cacheItems = computed.map((p) => {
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
        }
      } catch {}
    }

    return this.memoryCache;
  }

  async refreshCatalog(): Promise<PerfumeDTO[]> {
    this.memoryCache = [];
    this.lastFetchTime = 0;

    if (Db.isInitialized) {
      try {
        await Db.getRepository(CachedCatalogItem).clear();
      } catch {}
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

  
  private normalizeKey(value: string): string {
    return value
      .toLowerCase()
      .replace(/\s+/g, "")
      .trim();
  }

  private parseParfemiIds(raw: string): number[] {
    if (!raw) return [];

    let parsed: number[] = [];
    try {
      parsed = JSON.parse(raw) as number[];
    } catch {
      return [];
    }

    if (!Array.isArray(parsed)) return [];

    const out: number[] = [];
    for (const v of parsed) {
      if (typeof v === "number" && Number.isFinite(v)) out.push(v);
    }
    return out;
  }
}