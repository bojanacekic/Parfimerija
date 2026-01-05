import axios from "axios";
import { AuditLogType } from "../enums/AuditLogType";

export class AuditHelper {
    private readonly auditUrl: string;

    constructor() {
        this.auditUrl = process.env.AUDIT_SERVICE_URL || "http://localhost:3005/api/v1/audit";
    }

    async log(type: AuditLogType, description: string): Promise<void> {
        try {
            await axios.post(this.auditUrl, { type, description });
        } catch (error) {
            console.error("\x1b[31m[AuditHelper]\x1b[0m Failed to log event:", error);
        }
    }
}