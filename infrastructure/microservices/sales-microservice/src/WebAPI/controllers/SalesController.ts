import { Router, Request, Response } from "express";
import { ISalesService } from "../../Domain/services/ISalesService";
import { CheckoutValidator } from "../validators/CheckoutValidator";
import { ICatalogService } from "../../Domain/services/ICatalogService";

export class SalesController {
  private router = Router();

  constructor(
    private readonly salesService: ISalesService,
    private readonly catalogService: ICatalogService
  ) {
    // Rute
    this.router.get("/sales/health", this.health);
    this.router.get("/sales/catalog", this.catalog);
    this.router.post("/sales/checkout", this.checkout);
    this.router.get("/sales/receipts", this.getAllReceipts);
    this.router.get("/sales/receipts/:id", this.getReceiptById);
  }

  private health = async (_: Request, res: Response) => {
    return res.status(200).json({
      ok: true,
      service: "sales",
      time: new Date().toISOString()
    });
  };

  
  private catalog = async (_: Request, res: Response) => {
    try {
      const catalog = await this.catalogService.getCatalog();
      return res.status(200).json(catalog);
    } catch (error) {
      console.error("[SalesController] Error fetching catalog:", error);
      return res.status(500).json({ 
        message: "Greška pri učitavanju kataloga" 
      });
    }
  };

  private checkout = async (req: Request, res: Response) => {
    try {
      const userRole = (req.header("x-user-role") ?? "").toString();

      const validation = CheckoutValidator.validate(req.body);
      if (!validation.ok) {
        return res.status(400).json({ message: validation.message });
      }

      const result = await this.salesService.checkout(req.body, userRole);

      if (!result.success) {
        return res.status(400).json(result);
      }

      return res.status(201).json(result);
    } catch (error) {
      console.error("[SalesController] Checkout error:", error);
      return res.status(500).json({ 
        message: "Interna greška tokom checkout-a" 
      });
    }
  };

  private getAllReceipts = async (_: Request, res: Response) => {
    try {
      const receipts = await this.salesService.getAllReceipts();
      return res.status(200).json(receipts);
    } catch (error) {
      console.error("[SalesController] Error fetching receipts:", error);
      return res.status(500).json({ 
        message: "Greška pri učitavanju fiskalnih računa" 
      });
    }
  };

  private getReceiptById = async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Nevažeći ID računa" });
      }

      const receipt = await this.salesService.getReceiptById(id);

      if (!receipt) {
        return res.status(404).json({ message: "Račun nije pronađen" });
      }

      return res.status(200).json(receipt);
    } catch (error) {
      console.error("[SalesController] Error fetching receipt:", error);
      return res.status(500).json({ 
        message: "Greška pri učitavanju računa" 
      });
    }
  };

  getRouter(): Router {
    return this.router;
  }
}
