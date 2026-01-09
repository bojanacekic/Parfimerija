import { Router, Request, Response } from "express";
import { SalesService } from "../../Services/SalesService";
import { CheckoutValidator } from "../validators/CheckoutValidator";
import { CatalogService } from "../../Services/CatalogService";

export class SalesController {
  private router = Router();
  private readonly catalogService = new CatalogService();

  constructor(private readonly salesService: SalesService) {
    this.router.post("/sales/checkout", this.checkout);
    this.router.get("/sales/health", this.health);
    this.router.get("/sales/catalog", this.catalog);
  }

  private health = async (_: Request, res: Response) => {
    return res.status(200).json({ ok: true, service: "sales", time: new Date().toISOString() });
  };

  private checkout = async (req: Request, res: Response) => {
    const userRole = (req.header("x-user-role") ?? "").toString();

    const v = CheckoutValidator.validate(req.body);
    if (!v.ok) {
      return res.status(400).json({ message: v.message });
    }

    try {
      const result = await this.salesService.checkout(req.body, userRole);
      return res.status(201).json(result);
    } catch (e: any) {
      return res.status(500).json({ message: e?.message ?? "Greška pri checkout-u." });
    }
  };

  private catalog = async (_: Request, res: Response) => {
    return res.status(200).json(this.catalogService.getCatalog());
  };  

  getRouter(): Router {
    return this.router;
  }
}
