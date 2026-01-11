import { Router, Request, Response } from "express";
import { IProcessingService } from "../../Domain/services/IProcessingService";
import { validateStartProcessing } from "../validators/StartProcessingValidator";

export class ProcessingController {
  private readonly router = Router();

  constructor(private readonly service: IProcessingService) {
    this.router.get("/batches", this.getAll);
    this.router.get("/batches/:id", this.getById);
    this.router.post("/start", this.start);
    
    // 👇 DODAJ OVO
    this.router.get("/perfumes", this.getCatalog);
  }

  private getAll = async (_: Request, res: Response) => {
    res.json(await this.service.getAll());
  };

  private getById = async (req: Request, res: Response) => {
    try {
      res.json(await this.service.getById(Number(req.params.id)));
    } catch (e: any) {
      res.status(404).json({ message: e.message });
    }
  };

  private start = async (req: Request, res: Response) => {
    const v = validateStartProcessing(req.body);
    if (!v.success) return res.status(400).json({ message: v.message });

    try {
      const result = await this.service.start(req.body);
      res.status(201).json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  // 👇 DODAJ OVO
  private getCatalog = async (_: Request, res: Response) => {
    try {
      const catalog = await this.service.getCatalog();
      res.json(catalog);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  };

  getRouter() {
    return this.router;
  }
}
