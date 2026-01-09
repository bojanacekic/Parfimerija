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
    return (
      await this.axiosInstance.get("/sales/catalog", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async checkout(token: string, data: CheckoutRequestDTO): Promise<any> {
    return (
      await this.axiosInstance.post("/sales/checkout", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }
}
