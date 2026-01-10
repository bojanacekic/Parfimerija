import { Router, Request, Response } from "express";
import { ISalesAnalysisService } from "../../Domain/services/ISalesAnalysisService";
import { CreateSalesAnalysisReportDTO } from "../../Domain/DTOs/CreateSalesAnalysisReportDTO";

export class SalesAnalysisController {
  private readonly router = Router();

  constructor(private readonly service: ISalesAnalysisService) {
    this.initRoutes();
  }

  private initRoutes(): void {
    this.router.post("/analytics/reports", this.create);
    this.router.get("/analytics/reports", this.getAll);
    this.router.get("/analytics/reports/:id", this.getById);
  }

  private create = async (req: Request, res: Response) => {
    try {
      const dto: CreateSalesAnalysisReportDTO = req.body;
      const result = await this.service.createReport(dto);
      res.status(201).json(result);
    } catch (e) {
      res.status(500).json({ message: (e as Error).message });
    }
  };

  private getAll = async (_: Request, res: Response) => {
    try {
      const result = await this.service.getAllReports();
      res.json(result);
    } catch (e) {
      res.status(500).json({ message: (e as Error).message });
    }
  };

  private getById = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const result = await this.service.getReportById(id);
      res.json(result);
    } catch (e) {
      res.status(404).json({ message: (e as Error).message });
    }
  };

  public getRouter(): Router {
    return this.router;
  }
}