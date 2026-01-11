export type PerformanceAlgorithm =
  | "distribucioni_centar"
  | "magacinski_centar";

export interface RunSimulationDTO {
  algoritam: PerformanceAlgorithm;
  brojSimulacija: number;
  brojAmbalaža: number;
}