import { LogLevel } from "../enums/LogLevel";

export interface IAuditingService {
    log(level: LogLevel, message: string): Promise<boolean>;
}