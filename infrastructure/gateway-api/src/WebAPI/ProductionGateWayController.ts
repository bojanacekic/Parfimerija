import { Router, Request, Response } from "express";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../Middlewares/authorization/AuthorizeMiddleware";
import { ProductionGatewayService } from "../Services/ProductionGatewayService";

export class ProductionGateWayController {
  private readonly router: Router;

  constructor(private readonly service: ProductionGatewayService) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get(
      "/production/plants",
      authenticate,
      this.getPlants.bind(this)
    );

    this.router.post(
      "/production/plant",
      authenticate,
      authorize("admin", "seller", "sales_menager"),
      this.plant.bind(this)
    );

    this.router.post(
      "/production/adjust",
      authenticate,
      authorize("admin", "seller", "sales_menager"),
      this.adjust.bind(this)
    );

    this.router.post(
      "/production/harvest",
      authenticate,
      authorize("admin", "seller", "sales_menager"),
      this.harvest.bind(this)
    );
  }


  private async getPlants(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const plants = await this.service.getAllPlants(token);
      res.status(200).json(plants);
    } catch (error: any) {
      console.error("Get plants error:", error.message);
      res.status(500).json({ message: error.message });
    }
  }

  private async plant(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.plant(req.body, token);
      res.status(201).json(result);
    } catch (error: any) {
      console.error("Plant error:", error.message);
      res.status(400).json({ message: error.message });
    }
  }

  private async adjust(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.adjust(req.body, token);
      res.status(200).json(result);
    } catch (error: any) {
      console.error("Adjust error:", error.message);
      res.status(400).json({ message: error.message });
    }
  }

  private async harvest(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      const result = await this.service.harvest(req.body, token);
      res.status(200).json(result);
    } catch (error: any) {
      console.error("Harvest error:", error.message);
      res.status(400).json({ message: error.message });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}
