import { Router, Request, Response } from "express";
import { AuditGatewayService } from "../Services/AuditGatewayService";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";


export class AuditController {
  private readonly router = Router();

  constructor(private readonly service: AuditGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    this.router.get("/audit", authenticate, this.getAll);
    this.router.get("/audit/:id", authenticate, this.getById);
    this.router.post("/audit", authenticate, this.create);
    this.router.put("/audit/:id", authenticate, this.update);
    this.router.delete("/audit/:id", authenticate, this.delete);
  }

  private getAll = async (_: Request, res: Response) => {
    res.json(await this.service.getAll());
  };

  private getById = async (req: Request, res: Response) => {
    res.json(await this.service.getById(Number(req.params.id)));
  };

  private create = async (req: Request, res: Response) => {
    res.status(201).json(await this.service.create(req.body));
  };

  private update = async (req: Request, res: Response) => {
    res.json(
      await this.service.update(Number(req.params.id), req.body)
    );
  };

  private delete = async (req: Request, res: Response) => {
    await this.service.delete(Number(req.params.id));
    res.status(204).send();
  };

  getRouter() {
    return this.router;
  }
}
