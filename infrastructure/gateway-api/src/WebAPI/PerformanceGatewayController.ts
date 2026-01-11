import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { PerformanceGatewayService } from "../Services/PerformanceGatewayService";

export class PerformanceGatewayController {
  private readonly router = Router();

  constructor(private readonly service: PerformanceGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    // specifične rute prvo
    this.router.post("/simulate", authenticate, this.simulate);

    this.router.get("/reports/:id/pdf", authenticate, this.exportPdf);

    // generičke na kraju
    this.router.post("/reports", authenticate, this.createReport);
    this.router.get("/reports", authenticate, this.getReports);
    this.router.get("/reports/:id", authenticate, this.getReportById);

    // optional
    this.router.get("/health", this.health);
  }

  private health = async (_: Request, res: Response) => {
    try {
      const result = await this.service.health();
      res.json(result);
    } catch (e: any) {
      res.status(502).json({ message: e?.message ?? "Performance service unavailable" });
    }
  };

  private simulate = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.simulate(req.body, token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri simulaciji" });
    }
  };

  private createReport = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.createReport(req.body, token);
      return res.status(201).json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri kreiranju izveštaja" });
    }
  };

  private getReports = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getReports(token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri čitanju izveštaja" });
    }
  };

  private getReportById = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const id = Number(req.params.id);
      const result = await this.service.getReportById(id, token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri čitanju izveštaja" });
    }
  };

  private exportPdf = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const id = Number(req.params.id);

      const { buffer, filename } = await this.service.exportPdf(id, token);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(buffer);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri PDF exportu" });
    }
  };

  public getRouter(): Router {
    return this.router;
  }
}
