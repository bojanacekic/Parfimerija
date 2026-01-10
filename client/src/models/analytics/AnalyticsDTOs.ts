export type SalesPeriod = "NEDELJA" | "MESEC" | "GODINA" | "UKUPNO";

export type SalesSummaryDTO = {
  period: SalesPeriod;
  ukupnaProdaja: number;
  ukupnaZarada: number;
  ukupnoParfema: number;
  najjaciDan?: string; // opcionalno
};

export type SalesTrendDTO = {
  label: string;      // npr "Pon", "Uto" ili datum
  prodato: number;    // broj prodatih parfema
  zarada: number;     // RSD
};

export type TopPerfumeDTO = {
  naziv: string;
  prodaja: number; // broj komada
  prihod: number;  // RSD
};

export type SalesAnalysisReportDTO = {
  id: number;
  nazivIzvestaja: string;
  opis: string;
  period: string;
  ukupnaProdaja: number;
  ukupnaZarada: number;
  createdAt: string;
};

export type FiscalReceiptDTO = {
  id: number;
  brojRacuna: string;
  tipProdaje: string;
  nacinPlacanja: string;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
  createdAt: string;
};
