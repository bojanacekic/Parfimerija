import { Router, Request, Response } from "express";
import { IFiscalReceiptService } from "../../Domain/services/IFiscalReceiptService";
import { CreateFiscalReceiptDTO } from "../../Domain/DTOs/CreateFiscalReceiptDTO";

export class FiscalReceiptController {
  private readonly router = Router();

  constructor(private readonly service: IFiscalReceiptService) {
    this.initRoutes();
  }

  private initRoutes(): void {
    this.router.post("/analytics/receipts", this.create);
    this.router.get("/analytics/receipts", this.getAll);
    this.router.get("/analytics/receipts/:id", this.getById);
  }

  private create = async (req: Request, res: Response) => {
    try {
      const dto: CreateFiscalReceiptDTO = req.body;
      const result = await this.service.create(dto);
      res.status(201).json(result);
    } catch (e) {
      res.status(500).json({ message: (e as Error).message });
    }
  };

  private getAll = async (_: Request, res: Response) => {
    try {
      const result = await this.service.getAll();
      res.json(result);
    } catch (e) {
      res.status(500).json({ message: (e as Error).message });
    }
  };

  private getById = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const result = await this.service.getById(id);
      res.json(result);
    } catch (e) {
      res.status(404).json({ message: (e as Error).message });
    }
  };

  public getRouter(): Router {
    return this.router;
  }
}