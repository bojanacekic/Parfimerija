import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { SalesGatewayService } from "../Services/SalesGatewayService";

export class SalesGatewayController {
  private readonly router = Router();

  constructor(private readonly service: SalesGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    this.router.get("/catalog", authenticate, this.catalog);
    this.router.post("/checkout", authenticate, this.checkout);

    this.router.get("/health", this.health);
  }

  private health = async (_: Request, res: Response) => {
    try {
      const result = await this.service.health();
      res.json(result);
    } catch (e: any) {
      res.status(502).json({ message: e.message ?? "Sales service unavailable" });
    }
  };

  private catalog = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getCatalog(token);
      res.json(result);
    } catch (e: any) {
      res.status(502).json({ message: e.message ?? "Greška pri čitanju kataloga" });
    }
  };

  private checkout = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];

      const userRole =
        (req.headers["x-user-role"] as string) ||
        (req.headers["x-user-role".toLowerCase()] as string);

      const result = await this.service.checkout(req.body, token, userRole);
      return res.status(201).json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;

      if (data) return res.status(status).json(data);

      return res.status(status).json({ message: e?.message ?? "Greška pri checkout-u" });
    }
  };

  getRouter() {
    return this.router;
  }
}

