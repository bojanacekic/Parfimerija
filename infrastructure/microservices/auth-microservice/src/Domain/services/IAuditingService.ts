import { LogLevel } from "../enums/AuditLogType";

export interface IAuditingService {
    log(level: LogLevel, message: string): Promise<boolean>;
}