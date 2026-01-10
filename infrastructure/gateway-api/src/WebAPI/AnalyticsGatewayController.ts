import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { AnalyticsGatewayService } from "../Services/AnalyticsGatewayService";

export class AnalyticsGatewayController {
  private readonly router = Router();

  constructor(private readonly service: AnalyticsGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    // reports - specifične prvo
    this.router.post("/reports", authenticate, this.createReport);
    this.router.get("/reports", authenticate, this.getReports);

    this.router.get("/reports/summary/:period", authenticate, this.getSummary);
    this.router.get("/reports/trend", authenticate, this.getTrend);
    this.router.get("/reports/top10/revenue", authenticate, this.getTop10Revenue);
    this.router.get("/reports/top10", authenticate, this.getTop10);

    this.router.get("/reports/:id/pdf", authenticate, this.exportPdf);
    this.router.get("/reports/:id", authenticate, this.getReportById);

    // receipts
    this.router.post("/receipts", authenticate, this.createReceipt);
    this.router.get("/receipts", authenticate, this.getReceipts);
    this.router.get("/receipts/:id", authenticate, this.getReceiptById);
  }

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

  private getSummary = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const period = String(req.params.period);
      const result = await this.service.getSummary(period, token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri summary analizi" });
    }
  };

  private getTrend = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getTrend(token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri trend analizi" });
    }
  };

  private getTop10 = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getTop10(token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri top10" });
    }
  };

  private getTop10Revenue = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getTop10Revenue(token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri top10 revenue" });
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

  private createReceipt = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.createReceipt(req.body, token);
      return res.status(201).json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri kreiranju računa" });
    }
  };

  private getReceipts = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getReceipts(token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri čitanju računa" });
    }
  };

  private getReceiptById = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const id = Number(req.params.id);
      const result = await this.service.getReceiptById(id, token);
      return res.json(result);
    } catch (e: any) {
      const status = e?.response?.status ?? 502;
      const data = e?.response?.data;
      if (data) return res.status(status).json(data);
      return res.status(status).json({ message: e?.message ?? "Greška pri čitanju računa" });
    }
  };

  public getRouter(): Router {
    return this.router;
  }
}
