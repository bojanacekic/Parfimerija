import axios, { AxiosInstance } from "axios";
import { ISalesAPI } from "./ISalesAPI";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";
import { CheckoutRequestDTO } from "../../models/sales/CheckoutRequestDTO";

export class SalesAPI implements ISalesAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: { "Content-Type": "application/json" },
    });
  }

  async getCatalog(token: string): Promise<PerfumeDTO[]> {
    try {
      const response = await this.axiosInstance.get<PerfumeDTO[]>(
        "/sales/catalog",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("[SalesAPI] Catalog response:", response.data);
      return response.data;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Greška pri učitavanju kataloga";

      console.error("[SalesAPI] Error fetching catalog:", message);
      throw new Error(message);
    }
  }

  async checkout<T>(
    token: string,
    data: CheckoutRequestDTO
  ): Promise<T> {
    try {
      const response = await this.axiosInstance.post<T>(
        "/sales/checkout",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("[SalesAPI] Checkout response:", response.data);
      return response.data;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Greška pri izvršavanju naplate";

      console.error("[SalesAPI] Checkout error:", message);
      throw new Error(message);
    }
  }
}