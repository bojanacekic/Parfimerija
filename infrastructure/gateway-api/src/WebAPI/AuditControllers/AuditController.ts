import { Router, Request, Response } from "express";
import { AuditGatewayService } from "../../Services/AuditServices/AuditGatewayService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class AuditController {
  private readonly router = Router();

  constructor(private readonly service: AuditGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    this.router.get("/audit", authenticate, this.getAll);
    this.router.get("/audit/:id", authenticate, this.getById);
    // this.router.get("/audit", authenticate, authorize("admin"), this.getAll);
    // this.router.get("/audit/:id", authenticate, authorize("admin"), this.getById);
    this.router.post("/audit", authenticate, this.create);
    // this.router.put("/audit/:id", authenticate, authorize("admin"), this.update);
    // this.router.delete("/audit/:id", authenticate, authorize("admin"), this.delete);
    this.router.post("/audit", authenticate, this.create);
    this.router.put("/audit/:id", authenticate, this.update);
    this.router.delete("/audit/:id", authenticate, this.delete);


  }

  private getAll = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      res.json(await this.service.getAll(token));
    } catch (error: any) {
      console.error("Get all audit logs error:", error.message);
      // res.status(error.response?.status || 500).json({ 
      //   message: error.response?.data?.message || error.message 
      // });
      res.status(500).json({ message: error.message });
    }
  };

  private getById = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      res.json(await this.service.getById(Number(req.params.id), token));
    } catch (error: any) {
      console.error("Get audit log by ID error:", error.message);
      // res.status(error.response?.status || 500).json({ 
      //   message: error.response?.data?.message || error.message 
      // });
      res.status(500).json({ message: error.message });
    }
  };

  private create = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      res.status(201).json(await this.service.create(req.body, token));
    } catch (error: any) {
      console.error("Create audit log error:", error.message);
      // res.status(error.response?.status || 500).json({ 
      //   message: error.response?.data?.message || error.message 
      // });
      res.status(500).json({ message: error.message });
    }
  };

  private update = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      res.json(await this.service.update(Number(req.params.id), req.body, token));
    } catch (error: any) {
      console.error("Update audit log error:", error.message);
      // res.status(error.response?.status || 500).json({ 
      //   message: error.response?.data?.message || error.message 
      // });
       res.status(500).json({ message: error.message });
    }
  };

  private delete = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      await this.service.delete(Number(req.params.id), token);
      res.status(204).send();
    } catch (error: any) {
      console.error("Delete audit log error:", error.message);
      // res.status(error.response?.status || 500).json({ 
      //   message: error.response?.data?.message || error.message 
      // });
      res.status(500).json({ message: error.message });
    }
  };

  getRouter() {
    return this.router;
  }
}