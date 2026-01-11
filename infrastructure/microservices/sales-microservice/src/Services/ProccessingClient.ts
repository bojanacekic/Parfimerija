import { PerfumeDTO } from "../Domain/DTOs/PerfumeDTO";

export interface ProcessingClientResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class ProcessingClient {
  constructor(private readonly baseUrl: string) {}

  async getCatalog(): Promise<ProcessingClientResponse<PerfumeDTO[]>> {
    try {
      const res = await fetch(`${this.baseUrl}/processing/perfumes`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        let errorMessage = `Processing service error: ${res.status}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const perfumes = await res.json() as PerfumeDTO[];

      return {
        success: true,
        data: perfumes
      };
    } catch (error) {
      console.error("[ProcessingClient] Error fetching catalog:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error fetching catalog"
      };
    }
  }

  async getPerfumeById(id: number): Promise<ProcessingClientResponse<PerfumeDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/processing/perfumes/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        let errorMessage = `Perfume not found: ${id}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const perfume = await res.json() as PerfumeDTO;

      return {
        success: true,
        data: perfume
      };
    } catch (error) {
      console.error("[ProcessingClient] Error fetching perfume:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
}