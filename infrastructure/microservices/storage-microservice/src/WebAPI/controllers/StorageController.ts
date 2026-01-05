import { Router, Request, Response } from "express";
import { IStorageService } from "../../Domain/services/IStorageService";
import { validateSendPackages } from "../validators/SendPackagesValidator";

export class StorageController {
    private readonly router = Router();

    constructor(private readonly storageService: IStorageService) {
        this.initRoutes();
    }

    private initRoutes(): void {
        this.router.post("/storage/send", this.sendPackages);
        this.router.get("/storage/info", this.getInfo);
    }

    private sendPackages = async (req: Request, res: Response) => {
        const validation = validateSendPackages(req.body);

        if (!validation.success) {
            return res.status(400).json({ message: validation.message });
        }

        try {
            const result = await this.storageService.sendPackages(req.body.brojAmbalaza);
            res.json({
                success: true,
                sentPackages: result,
                totalSent: result.length
            });
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    private getInfo = async (_: Request, res: Response) => {
        try {
            res.json({
                packagesPerShipment: this.storageService.getPackagesPerShipment(),
                timePerPackage: this.storageService.getTimePerPackage()
            });
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    getRouter(): Router {
        return this.router;
    }
}