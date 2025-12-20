import axios, { AxiosInstance } from "axios";
import { IAuditAPI } from "./IAuditAPI";
import { AuditLogDTO } from "../../models/audit/AuditLogDTO";
import { CreateAuditLogDTO } from "../../models/audit/CreateAuditLogDTO";
import { UpdateAuditLogDTO } from "../../models/audit/UpdateAuditLogDTO";

export class AuditAPI implements IAuditAPI {
  private readonly axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_GATEWAY_URL,
      headers: { "Content-Type": "application/json" },
    });
  }

  async getAll(): Promise<AuditLogDTO[]> {
    return (await this.axiosInstance.get("/audit")).data;
  }

  async getById(id: number): Promise<AuditLogDTO> {
    return (await this.axiosInstance.get(`/audit/${id}`)).data;
  }

  async create(data: CreateAuditLogDTO): Promise<AuditLogDTO> {
    return (await this.axiosInstance.post("/audit", data)).data;
  }

  async update(id: number, data: UpdateAuditLogDTO): Promise<AuditLogDTO> {
    return (await this.axiosInstance.put(`/audit/${id}`, data)).data;
  }

  async delete(id: number): Promise<void> {
    await this.axiosInstance.delete(`/audit/${id}`);
  }
}
