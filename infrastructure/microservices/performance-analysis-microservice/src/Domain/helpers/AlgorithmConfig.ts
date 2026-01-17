export type AlgorithmType = "distribucioni_centar" | "magacinski_centar";

export interface AlgorithmSettings {
  maxAmbalaze: number;
  vremePakovanja: number;
  referentnoVreme: number;
  naziv: string;
}

export class AlgorithmConfig {
  private static readonly CONFIGS: Record<AlgorithmType, AlgorithmSettings> = {
    distribucioni_centar: {
      maxAmbalaze: 3,
      vremePakovanja: 0.5,
      referentnoVreme: 10,
      naziv: "Distribucioni centar",
    },
    magacinski_centar: {
      maxAmbalaze: 1,
      vremePakovanja: 2.5,
      referentnoVreme: 30,
      naziv: "Magacinski centar",
    },
  };

  static getConfig(algoritam: AlgorithmType): AlgorithmSettings {
    return this.CONFIGS[algoritam];
  }

  static getName(algoritam: AlgorithmType): string {
    return this.CONFIGS[algoritam].naziv;
  }
}