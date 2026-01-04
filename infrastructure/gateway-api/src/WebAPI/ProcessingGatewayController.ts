import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { ProcessingGatewayService } from "../Services/ProcessingGatewayService";

export class ProcessingGatewayController {
  private readonly router = Router();

  constructor(private readonly service: ProcessingGatewayService) {
    this.initRoutes();
  }

  private initRoutes() {
    this.router.post("/start", authenticate, this.start);
    this.router.get("/batches", authenticate, this.batches);
  }

  private start = async (req: Request, res: Response) => {
    // console.log("uslppppppppppppppppppp");
    // console.log("AUTH HEADER FROM FRONTEND:", req.headers.authorization);

    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.start(req.body, token);
      res.status(201).json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  private batches = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.getBatches(token);
      res.json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  getRouter() {
    return this.router;
  }
}
