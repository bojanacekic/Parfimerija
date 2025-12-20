import { AuditLogDTO } from "../DTOs/AuditDTO";
import { CreateAuditLogDTO } from "../DTOs/CreateAuditLogDTO";
import { UpdateAuditLogDTO } from "../DTOs/UpdateAuditLogDTO";

export interface IAuditGatewayService {
  getAll(): Promise<AuditLogDTO[]>;
  getById(id: number): Promise<AuditLogDTO>;
  create(data: CreateAuditLogDTO): Promise<AuditLogDTO>;
  update(id: number, data: UpdateAuditLogDTO): Promise<AuditLogDTO>;
  delete(id: number): Promise<void>;
}
