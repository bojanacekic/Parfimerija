import axios from "axios";
import { IProcessingService } from "../Domain/services/IProcessingService";

export class ProcessingService implements IProcessingService {
  private productionBaseUrl = "http://localhost:3003/api/v1";

  async processPerfume(
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ) {
    if (!perfumeType?.trim()) {
      throw new Error("perfumeType is required");
    }

    if (!quantity || quantity <= 0) {
      throw new Error("quantity must be > 0");
    }

    if (volumeMl !== 150 && volumeMl !== 250) {
      throw new Error("volume must be 150 or 250");
    }

    const neededPlants = Math.ceil((quantity * volumeMl) / 50);

    try {
      await axios.post(`${this.productionBaseUrl}/production/harvest`, {
        plantType: perfumeType,
        quantity: neededPlants,
      });

      const oilStrength = Math.round(Math.random() * 500) / 100;

      if (oilStrength > 4.0) {
        await axios.post(`${this.productionBaseUrl}/production/balance`, {
          plantType: perfumeType,
          processedOilStrength: oilStrength,
        });
      }

      return {
        perfumeType,
        quantity,
        volumeMl,
        neededPlants,
        oilStrength,
      };
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Production service error";

      throw new Error(msg);
    }
  }
}
