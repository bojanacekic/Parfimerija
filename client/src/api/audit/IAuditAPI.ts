import { AuditLogDTO } from "../../models/audit/AuditLogDTO";
import { CreateAuditLogDTO } from "../../models/audit/CreateAuditLogDTO";
import { UpdateAuditLogDTO } from "../../models/audit/UpdateAuditLogDTO";

export interface IAuditAPI {
  getAll(): Promise<AuditLogDTO[]>;
  getById(id: number): Promise<AuditLogDTO>;
  create(data: CreateAuditLogDTO): Promise<AuditLogDTO>;
  update(id: number, data: UpdateAuditLogDTO): Promise<AuditLogDTO>;
  delete(id: number): Promise<void>;
}
