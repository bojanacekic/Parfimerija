import { CreateAuditLogDTO } from "../DTOs/CreateAuditLogDTO";
import { UpdateAuditLogDTO } from "../DTOs/UpdateAuditLogDTO";
import { AuditLogDTO } from "../DTOs/AuditDTO";

export interface IAuditGatewayService {
  getAll(token?: string): Promise<AuditLogDTO[]>;
  getById(id: number, token?: string): Promise<AuditLogDTO>;
  create(data: CreateAuditLogDTO, token?: string): Promise<AuditLogDTO>;
  update(id: number, data: UpdateAuditLogDTO, token?: string): Promise<AuditLogDTO>;
  delete(id: number, token?: string): Promise<void>;
}