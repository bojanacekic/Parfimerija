import { Router, Request, Response } from "express";
import { IProcessingService } from "../../Domain/services/IProcessingService";

export class ProcessingController {
  private router = Router();

  constructor(private readonly service: IProcessingService) {
    this.router.post("/process", this.process);
  }

  getRouter() {
    return this.router;
  }

  private process = async (req: Request, res: Response) => {
    try {
      const { perfumeType, quantity, volumeMl } = req.body;

      const result = await this.service.processPerfume(
        perfumeType,
        quantity,
        volumeMl
      );

      res.json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  };
}
