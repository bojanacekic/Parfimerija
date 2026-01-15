import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO";
import { IProcessingClient } from "../Domain/services/IProcessingClient";
import { ProcessingClientResponse } from "../Domain/types/ProcessingClientResponse";

export class ProcessingClient implements IProcessingClient {
  constructor(private readonly baseUrl: string) {}

  private async parseErrorMessage(res: Response, fallback: string): Promise<string> {
    try {
      const errorData = (await res.json()) as { message?: string };

      if (typeof errorData?.message === "string") {
        return errorData.message;
      }
    } catch {
      
    }
    return fallback;
  }

  async getCatalog(): Promise<ProcessingClientResponse<PerfumeDTO[]>> {
    try {
      const res = await fetch(`${this.baseUrl}/processing/perfumes`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Processing service error: ${res.status}`
        );

        return {
          success: false,
          message: msg,
        };
      }

      const perfumes = (await res.json()) as PerfumeDTO[];

      return {
        success: true,
        data: perfumes,
      };
    } catch (error) {
      console.error("[ProcessingClient] Error fetching catalog:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri učitavanju kataloga parfema",
      };
    }
  }
  async registerSale(
    perfumeId: number,
    quantity: number
  ): Promise<ProcessingClientResponse<void>> {
    try {
      const res = await fetch(
        `${this.baseUrl}/processing/perfumes/${perfumeId}/sell`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ quantity }),
        }
      );

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          "Failed to register sale"
        );

        return {
          success: false,
          message: msg,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error("[ProcessingClient] Error registering sale:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri registraciji prodaje",
      };
    }
  }
  async getPerfumeById(
    id: number
  ): Promise<ProcessingClientResponse<PerfumeDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/processing/perfumes/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Parfem nije pronađen: ${id}`
        );

        return {
          success: false,
          message: msg,
        };
      }

      const perfume = (await res.json()) as PerfumeDTO;

      return {
        success: true,
        data: perfume,
      };
    } catch (error) {
      console.error("[ProcessingClient] Error fetching perfume:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri učitavanju parfema",
      };
    }
  }
}