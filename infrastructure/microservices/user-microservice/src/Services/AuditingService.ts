import axios from "axios";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { LogLevel } from "../Domain/enums/LogLevel";

export class AuditingService implements IAuditingService {
    private auditUrl: string;

    constructor() {
        if (!process.env.AUDIT_SERVICE_API) {
            throw new Error("AUDIT_SERVICE_API env not defined");
        }
        this.auditUrl = process.env.AUDIT_SERVICE_API;
    }

    async log(level: LogLevel, message: string): Promise<boolean> {
        try {
            await axios.post(`${this.auditUrl}/audit`, {
                type: level,
                description: message,
            });
            return true;
        } catch (err) {
            console.error("Failed to send audit log:", err);
            return false;
        }
    }
}