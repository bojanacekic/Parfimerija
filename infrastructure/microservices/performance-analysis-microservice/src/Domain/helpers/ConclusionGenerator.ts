import { AlgorithmConfig, AlgorithmType } from "./AlgorithmConfig";

export class ConclusionGenerator {
  private static readonly EXCELLENT_THRESHOLD = 80;
  private static readonly SATISFACTORY_THRESHOLD = 60;
  private static readonly MODERATE_THRESHOLD = 40;

  static generate(
    algoritam: AlgorithmType,
    prosecnoVreme: number,
    maxAmbalaze: number,
    efikasnost: number
  ): string {
    const name = AlgorithmConfig.getName(algoritam);

    let zakljucak = `${name} obrađuje maksimalno ${maxAmbalaze} ambalažu po slanju sa prosečnim vremenom nabavke ${prosecnoVreme}s. `;

    zakljucak += this.getEfficiencyMessage(efikasnost);

    return zakljucak;
  }


  private static getEfficiencyMessage(efikasnost: number): string {
    if (efikasnost >= this.EXCELLENT_THRESHOLD) {
      return "Algoritam pokazuje odličnu efikasnost i preporučuje se za produkcijsko okruženje.";
    }

    if (efikasnost >= this.SATISFACTORY_THRESHOLD) {
      return "Algoritam pokazuje zadovoljavajuću efikasnost sa prostora za optimizaciju.";
    }

    if (efikasnost >= this.MODERATE_THRESHOLD) {
      return "Algoritam ima umerenu efikasnost i trebalo bi razmotriti optimizacije.";
    }

    return "Algoritam pokazuje nisku efikasnost i potrebne su značajne optimizacije.";
  }
}