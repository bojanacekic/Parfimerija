import { AlgorithmConfig, AlgorithmType } from "./AlgorithmConfig";

export interface SimulationDetail {
  simulacijaBroj: number;
  vreme: number;
  obradjeneAmbalaze: number;
}

export class SimulationCalculator {
  private static readonly JITTER_MIN = 0.8;
  private static readonly JITTER_MAX = 1.2;
  private static readonly PRECISION = 2;

  static calculateSimulationTime(
    brojAmbalaža: number,
    maxAmbalaze: number,
    vremePakovanja: number
  ): number {
    const brojSlanja = Math.ceil(brojAmbalaža / maxAmbalaze);
    const baseVreme = brojSlanja * vremePakovanja;
    
    const jitterFactor = this.JITTER_MIN + Math.random() * (this.JITTER_MAX - this.JITTER_MIN);
    
    return Number((baseVreme * jitterFactor).toFixed(this.PRECISION));
  }


  static calculateAverageTime(totalTime: number, numberOfSimulations: number): number {
    return Number((totalTime / numberOfSimulations).toFixed(this.PRECISION));
  }


  static calculateEfficiency(
    prosecnoVreme: number,
    referentnoVreme: number
  ): number {
    const rawEfficiency = 100 - (prosecnoVreme / referentnoVreme) * 50;
    
    return Math.min(100, Math.max(0, Number(rawEfficiency.toFixed(this.PRECISION))));
  }

 
  static runSimulation(
    algoritam: AlgorithmType,
    brojSimulacija: number,
    brojAmbalaža: number
  ): {
    detalji: SimulationDetail[];
    prosecnoVreme: number;
    efikasnost: number;
    maxAmbalaze: number;
  } {
    const config = AlgorithmConfig.getConfig(algoritam);
    const detalji: SimulationDetail[] = [];
    let ukupnoVreme = 0;

    for (let i = 1; i <= brojSimulacija; i++) {
      const vreme = this.calculateSimulationTime(
        brojAmbalaža,
        config.maxAmbalaze,
        config.vremePakovanja
      );

      detalji.push({
        simulacijaBroj: i,
        vreme,
        obradjeneAmbalaze: brojAmbalaža,
      });

      ukupnoVreme += vreme;
    }

    const prosecnoVreme = this.calculateAverageTime(ukupnoVreme, brojSimulacija);
    const efikasnost = this.calculateEfficiency(prosecnoVreme, config.referentnoVreme);

    return {
      detalji,
      prosecnoVreme,
      efikasnost,
      maxAmbalaze: config.maxAmbalaze,
    };
  }
}