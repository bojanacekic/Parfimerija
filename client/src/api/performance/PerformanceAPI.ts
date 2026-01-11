import axios, { AxiosInstance } from "axios";
import { IPerformanceAPI } from "./IPerformanceAPI";
import { CreatePerformanceReportDTO } from "../../models/performance/CreatePerformanceReportDTO";
import { PerformanceReportDTO } from "../../models/performance/PerformanceReportDTO";
import { RunSimulationDTO } from "../../models/performance/RunSimulationDTO";
import { SimulationResultDTO } from "../../models/performance/SimulationResultDTO";


export class PerformanceAPI implements IPerformanceAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: { "Content-Type": "application/json" },
    });
  }

  async simulate(token: string, data: RunSimulationDTO): Promise<SimulationResultDTO> {
    return (
      await this.axiosInstance.post("/performance/simulate", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async createReport(token: string, data: CreatePerformanceReportDTO): Promise<PerformanceReportDTO> {
    return (
      await this.axiosInstance.post("/performance/reports", data, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getReports(token: string): Promise<PerformanceReportDTO[]> {
    return (
      await this.axiosInstance.get("/performance/reports", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async getReportById(token: string, id: number): Promise<PerformanceReportDTO> {
    return (
      await this.axiosInstance.get(`/performance/reports/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).data;
  }

  async exportReportPdf(token: string, id: number): Promise<Blob> {
    return (
      await this.axiosInstance.get(`/performance/reports/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      })
    ).data;
  }
}
