export interface PerformanceReportDTO {
  id: number;
  nazivIzvestaja: string;
  algoritam: string;
  brojSimulacija: number;
  prosecnoVreme: number;
  maksimalnoAmbalaža: number;
  efikasnost: number;
  zakljucak?: string;
  opis?: string;
  createdAt: string;
}