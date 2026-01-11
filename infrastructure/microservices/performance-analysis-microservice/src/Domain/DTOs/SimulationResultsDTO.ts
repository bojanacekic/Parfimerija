export interface SimulationResultDTO {
  algoritam: string;
  brojSimulacija: number;
  prosecnoVreme: number;
  maksimalnoAmbalaža: number;
  efikasnost: number;
  zakljucak: string;
  detalji: {
    simulacijaBroj: number;
    vreme: number;
    obradjeneAmbalaze: number;
  }[];
}