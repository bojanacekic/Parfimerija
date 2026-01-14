import axios from "axios";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class AuditingService implements IAuditingService{
    private base = process.env.AUDIT_SERVICE_API ?? "http://localhost:3005/api/v1";
    async log(level: AuditLogType, message: string): Promise<boolean> {
        try{
            await axios.post(`${this.base}/audit`,{
                type: level,
                description: `[PROIZVODNJA] ${message}`,
            });
            return true;
        }catch(e){
            console.error("[PROIZVODNJA][Audit] Failed:", e);
            return false;
        }
    }
}