import { Router, Request, Response } from "express";
import { StorageServiceFactory } from "../../Services/StorageServiceFactory";
import { validateSendPackages } from "../validators/SendPackagesValidator";
import { authenticate } from "../middlewares/AuthMiddleware";

export class StorageController {
    private readonly router = Router();

    constructor(private readonly serviceFactory: StorageServiceFactory) {
        this.initRoutes();
    }

    private initRoutes(): void {
        // JEDAN endpoint za slanje - role-based dependency injection
        this.router.post("/storage/send", authenticate, this.sendPackages);
        this.router.get("/storage/info", authenticate, this.getInfo);
    }

    private sendPackages = async (req: Request, res: Response) => {
        const validation = validateSendPackages(req.body);

        if (!validation.success) {
            return res.status(400).json({ message: validation.message });
        }

        try {
            // Dependency injection - izbor servisa na osnovu uloge
            const userRole = req.user?.role || "";
            const storageService = this.serviceFactory.getService(userRole);

            const result = await storageService.sendPackages(req.body.brojAmbalaza);
            
            res.json({
                success: true,
                sentPackages: result,
                totalSent: result.length,
                serviceType: userRole === "SALES_MANAGER" ? "Distribution" : "Magazine"
            });
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    private getInfo = async (req: Request, res: Response) => {
        try {
            const userRole = req.user?.role || "";
            const storageService = this.serviceFactory.getService(userRole);

            res.json({
                role: userRole,
                packagesPerShipment: storageService.getPackagesPerShipment(),
                timePerPackage: storageService.getTimePerPackage(),
                serviceType: userRole === "SALES_MANAGER" ? "Distribution" : "Magazine"
            });
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    getRouter(): Router {
        return this.router;
    }
}