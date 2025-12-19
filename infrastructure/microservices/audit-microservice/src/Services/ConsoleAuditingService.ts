import { IAuditingService } from "../Domain/services/IAuditingService";
import { LogLevel } from "../Domain/enums/LogLevel";

export class ConsoleAuditingService implements IAuditingService {
    async log(level: LogLevel, message: string): Promise<boolean> {
    try {
        const timestamp = new Date().toISOString();
        const formatted = `[${timestamp}] [${level}] ${message}`;
    switch (level) {
        case LogLevel.ERROR:
            console.error(formatted);
            break;
        case LogLevel.WARN:
            console.warn(formatted);
            break;
        case LogLevel.INFO:
            console.info(formatted);
            break;
        case LogLevel.DEBUG:
            console.debug(formatted);
            break;
        default:
            console.log(formatted);
     }
    return true;
}catch {
    return false;
}
}
}