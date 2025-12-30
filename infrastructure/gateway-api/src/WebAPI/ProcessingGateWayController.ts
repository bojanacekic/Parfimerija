import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../Middlewares/authorization/AuthorizeMiddleware";
import { AuditGatewayService } from "../Services/AuditGatewayService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { ProcessingGatewayService } from "../Services/ProcessingGatewayService";

export class ProcessingGateWayController {
  private readonly router: Router;

  constructor(
    private readonly service: ProcessingGatewayService,
    private readonly audit: AuditGatewayService
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      "/processing/process",
      authenticate,
      authorize("admin", "seller", "sales_manager", "sales_menager"),
      this.process.bind(this)
    );
  }

  private async process(req: Request, res: Response): Promise<void> {

// console.log("✅ REQUEST PROŠAO KROZ GATEWAY /processing/process");


    const token = req.headers.authorization?.split(" ")[1];

    try {
      const result = await this.service.processPerfume(req.body, token);

      // SUCCESS audit
      await this.audit.create(
        {
          type: AuditLogType.INFO,
          description: `[PROCESSING] OK - perfumeType=${req.body?.perfumeType}, quantity=${req.body?.quantity}, volumeMl=${req.body?.volumeMl}`,
        },
        token
      );

      res.status(200).json(result);
    } catch (error: any) {
      try {
        await this.audit.create(
          {
            type: AuditLogType.ERROR,
            description: `[PROCESSING] FAIL - ${error?.message ?? "Unknown error"}`,
          },
          token
        );
      } catch {
      }

      res.status(400).json({ message: error?.message ?? "Processing error" });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}
