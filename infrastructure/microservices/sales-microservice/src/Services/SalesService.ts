import { CheckoutRequestDTO } from "../Domain/DTOs/CheckoutRequestDTO";
import { StorageClient } from "./StorageClient";
import { AuditingService } from "./AuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class SalesService {
  constructor(
    private readonly storageClient: StorageClient,
    private readonly auditing: AuditingService
  ) {}

  async checkout(dto: CheckoutRequestDTO, userRole: string) {
    await this.auditing.log(AuditLogType.INFO, `[Sales] Checkout started, brojAmbalaza=${dto.brojAmbalaza}`);

    const storageResult = await this.storageClient.sendPackages(dto.brojAmbalaza, userRole);

    await this.auditing.log(AuditLogType.INFO, `[Sales] Storage send OK, totalSent=${storageResult?.totalSent}`);

    // kasnije: raspakovanje parfemiIds + poziv analytics
    return {
      success: true,
      requestedPackages: dto.brojAmbalaza,
      receivedPackages: storageResult?.totalSent ?? 0,
      packages: storageResult?.sentPackages ?? []
    };
  }
}
