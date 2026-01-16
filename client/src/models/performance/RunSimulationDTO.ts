import { PerformanceAlgorithm } from "../../enums/PerformanceAlgorithm";

export interface RunSimulationDTO {
  algoritam: PerformanceAlgorithm;
  brojSimulacija: number;
  brojAmbalaža: number;
}