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
      const response = await this.axiosInstance.get("/sales/catalog", {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });
      
      console.log("[SalesAPI] Catalog response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("[SalesAPI] Error fetching catalog:", error.response?.data || error.message);
      throw error;
    }
  }

  async checkout(token: string, data: CheckoutRequestDTO): Promise<any> {
    try {
      const response = await this.axiosInstance.post("/sales/checkout", data, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });
      
      console.log("[SalesAPI] Checkout response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("[SalesAPI] Checkout error:", error.response?.data || error.message);
      throw error;
    }
  }
}