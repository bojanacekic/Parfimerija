import { Router, Request, Response } from "express";
import { validateCheckout } from "../validators/CheckoutValidator";
import { StorageClient } from "../../Services/StorageClient";
import { SalesService } from "../../Services/SalesService";
import { AuditingService } from "../../Services/AuditingService";

export class SalesController {
  private readonly router = Router();
  private readonly salesService: SalesService;

  constructor() {
    const storageBaseUrl = process.env.STORAGE_SERVICE_URL || "http://localhost:3006/api/v1";
    const storageClient = new StorageClient(storageBaseUrl);
    const auditingService = new AuditingService();

    this.salesService = new SalesService(storageClient, auditingService);
    this.initRoutes();
  }

  private initRoutes(): void {
    this.router.get("/sales/info", this.info);
    this.router.post("/sales/checkout", this.checkout);
  }

  private info = async (_: Request, res: Response) => {
    res.json({ service: "sales-microservice", ok: true });
  };

  private checkout = async (req: Request, res: Response) => {
    const validation = validateCheckout(req.body);
    if (!validation.success) {
      return res.status(400).json({ message: validation.message });
    }

    const userRole = (req.headers["x-user-role"] as string) || "";
    if (!userRole) {
      return res.status(400).json({ message: "User role is missing" });
    }

    try {
      const result = await this.salesService.checkout(req.body, userRole);
      return res.status(201).json(result);
    } catch (e) {
      return res.status(500).json({ message: (e as Error).message });
    }
  };

  getRouter(): Router {
    return this.router;
  }
}
