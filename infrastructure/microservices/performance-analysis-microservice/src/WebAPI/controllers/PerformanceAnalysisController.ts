import { Router, Request, Response } from "express";
import { IPerformanceAnalysisService } from "../../Domain/services/IPerformanceAnalysisService";
import { CreatePerformanceReportDTO, RunSimulationDTO } from "../../Domain/DTOs/PerformanceDTOs";

export class PerformanceAnalysisController {
  private readonly router = Router();

  constructor(private readonly service: IPerformanceAnalysisService) {
    this.initRoutes();
  }

  private initRoutes(): void {
    // Simulacije - specifične rute prvo
    this.router.post("/performance/simulate", this.simulate);

    // PDF export
    this.router.get("/performance/reports/:id/pdf", this.pdf);

    // CRUD operacije - generičke rute na kraju
    this.router.post("/performance/reports", this.create);
    this.router.get("/performance/reports", this.getAll);
    this.router.get("/performance/reports/:id", this.getById);
  }

  // =========================
  // SIMULACIJE
  // =========================
  private simulate = async (req: Request, res: Response) => {
    try {
      const dto: RunSimulationDTO = req.body;

      // Validacija
      if (!dto.algoritam || !["distribucioni_centar", "magacinski_centar"].includes(dto.algoritam)) {
        return res.status(400).json({ 
          message: "Algoritam mora biti 'distribucioni_centar' ili 'magacinski_centar'" 
        });
      }

      if (!dto.brojSimulacija || dto.brojSimulacija < 1 || dto.brojSimulacija > 100) {
        return res.status(400).json({ 
          message: "Broj simulacija mora biti između 1 i 100" 
        });
      }

      if (!dto.brojAmbalaža || dto.brojAmbalaža < 1) {
        return res.status(400).json({ 
          message: "Broj ambalaza mora biti veći od 0" 
        });
      }

      const result = await this.service.runSimulation(dto);
      res.status(200).json(result);
    } catch (e) {
      res.status(500).json({ message: (e as Error).message });
    }
  };

  // =========================
  // CRUD
  // =========================
  private create = async (req: Request, res: Response) => {
    try {
      const dto: CreatePerformanceReportDTO = req.body;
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
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Neispravan ID izveštaja" });
      }

      const result = await this.service.getReportById(id);
      res.json(result);
    } catch (e) {
      res.status(404).json({ message: (e as Error).message });
    }
  };

  // =========================
  // PDF EXPORT
  // =========================
  private pdf = async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Neispravan ID izveštaja" });
      }

      const buffer = await this.service.exportPdf(id);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="performance-report-${id}.pdf"`
      );
      res.status(200).send(buffer);
    } catch (e) {
      res.status(404).json({ message: (e as Error).message });
    }
  };

  public getRouter(): Router {
    return this.router;
  }
}