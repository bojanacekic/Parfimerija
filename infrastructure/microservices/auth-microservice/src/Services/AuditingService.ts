/*import axios from "axios";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { LogLevel } from "../Domain/enums/LogLevel";

export class AuditingService implements IAuditingService {
    private auditUrl = process.env.AUDIT_SERVICE_URL ?? "http://localhost:3005/api/v1/audit";

    async log(level: LogLevel, message: string): Promise<boolean> {
        try {
            await axios.post(this.auditUrl, { level, message });
            return true;
        } catch (err) {
            console.error("[AuditService] Error sending log:", err);
            return false;
        }
    }
}*/
import axios from "axios";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { LogLevel } from "../Domain/enums/LogLevel";

export class AuditingService implements IAuditingService {
    private auditUrl = process.env.AUDIT_SERVICE_URL ?? "http://localhost:3005/api/v1/audit";

    async log(level: LogLevel, message: string): Promise<boolean> {
        try {
            await axios.post(this.auditUrl, {
                type: level,        // tip loga
                description: message // opis loga
            });
            return true;
        } catch (err) {
            console.error("[AuditService] Error sending log:", err);
            return false;
        }
    }
}
