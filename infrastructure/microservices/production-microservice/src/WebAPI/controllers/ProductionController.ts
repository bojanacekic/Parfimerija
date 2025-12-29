import { Router, Request, Response } from "express";
import { IProductionService } from "../../Domain/services/IProductionService";

export class ProductionController {
  private readonly router = Router();

  constructor(private readonly service: IProductionService) {
    this.router.get("/plants", this.getAll);
    this.router.post("/plant", this.plant);
    this.router.post("/adjust", this.adjust);
    this.router.post("/harvest", this.harvest);
    this.router.post("/production/balance", this.balance);
  }

  private getAll = async (_: Request, res: Response) => {
    res.json(await this.service.getAllPlants());
  };

  private plant = async (req: Request, res: Response) => {
    try {
      res.status(201).json(await this.service.plant(req.body));
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  private adjust = async (req: Request, res: Response) => {
    try {
      res.json(await this.service.adjustOilStrength(req.body));
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  private harvest = async (req: Request, res: Response) => {
    try {
      res.json(await this.service.harvest(req.body));
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };

  private async balance(req: Request, res: Response) {
  try {
    const { plantType, processedOilStrength } = req.body;
    const result = await this.service.plantAndAdjust(plantType, processedOilStrength);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
}


  getRouter() {
    return this.router;
  }
}
