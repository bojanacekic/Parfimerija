import axios, { AxiosInstance } from "axios";
import { IProcessingAPI } from "./IProcessingAPI";

export interface ProcessingResult {
  perfumeType: string;
  quantity: number;
  volumeMl: number;
}

export default class ProcessingAPI implements IProcessingAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  async processPerfume(
    token: string,
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ): Promise<ProcessingResult> {
    try {
      const response = await this.axiosInstance.post(
        "/processing/process",
        { perfumeType, quantity, volumeMl },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (err: any) {
      throw new Error(
        err?.response?.data?.message || "Greška pri komunikaciji sa servisom"
      );
    }
  }
}
