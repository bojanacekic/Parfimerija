import { SimulationDetailDTO } from "./SimulationDetailDTO";


export interface SimulationResultDTO {
  algoritam: string;
  brojSimulacija: number;
  prosecnoVreme: number;
  maksimalnoAmbalaža: number;
  efikasnost: number;
  zakljucak: string;
  detalji: SimulationDetailDTO[];
}