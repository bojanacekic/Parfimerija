import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO";

export class CatalogService {
  getCatalog(): PerfumeDTO[] {
    return [
      { id: 1, naziv: "Rose Noir", tip: "PARFEM", netoMl: 150, serijskiBroj: "PP-2025-1", cena: 55, dostupno: 20 },
      { id: 2, naziv: "Citrus Veil", tip: "KOLONJSKA_VODA", netoMl: 250, serijskiBroj: "PP-2025-2", cena: 35, dostupno: 15 },
      { id: 3, naziv: "Amber Atelier", tip: "PARFEM", netoMl: 150, serijskiBroj: "PP-2025-3", cena: 65, dostupno: 10 },
    ];
  }
}
