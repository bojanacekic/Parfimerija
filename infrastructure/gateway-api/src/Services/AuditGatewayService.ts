import axios from "axios";
import { IAuditGatewayService } from "../Domain/services/IAuditGatewayService";
import { CreateAuditLogDTO } from "../Domain/DTOs/CreateAuditLogDTO";
import { UpdateAuditLogDTO } from "../Domain/DTOs/UpdateAuditLogDTO";
import { AuditLogDTO } from "../Domain/DTOs/AuditDTO";

export class AuditGatewayService implements IAuditGatewayService {
  private readonly baseUrl = process.env.AUDIT_SERVICE_URL + "/audit";

  async getAll(): Promise<AuditLogDTO[]> {
    const res = await axios.get(this.baseUrl);
    return res.data;
  }

  async getById(id: number): Promise<AuditLogDTO> {
    const res = await axios.get(`${this.baseUrl}/${id}`);
    return res.data;
  }

  async create(data: CreateAuditLogDTO): Promise<AuditLogDTO> {
    const res = await axios.post(this.baseUrl, data);
    return res.data;
  }

  async update(id: number, data: UpdateAuditLogDTO): Promise<AuditLogDTO> {
    const res = await axios.put(`${this.baseUrl}/${id}`, data);
    return res.data;
  }

  async delete(id: number): Promise<void> {
    await axios.delete(`${this.baseUrl}/${id}`);
  }
}
