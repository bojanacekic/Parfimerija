import axios, { AxiosInstance } from "axios";
import { IProcessingAPI } from "./IProcessingAPI";
import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";
import { StartProcessingDTO } from "../../models/processing/StartProcessingDTO";

export class ProcessingAPI implements IProcessingAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: { "Content-Type": "application/json" },
    });
  }

  async getBatches(token: string): Promise<ProcessedBatchDTO[]> {
    const response = await this.axiosInstance.get("/processing/batches", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }

  async startProcessing(token: string, data: StartProcessingDTO): Promise<ProcessedBatchDTO> {
    const response = await this.axiosInstance.post("/processing/start", data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }
}