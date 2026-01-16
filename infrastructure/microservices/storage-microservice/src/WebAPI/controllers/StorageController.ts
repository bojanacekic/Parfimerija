import { Router, Request, Response } from "express";
import { validateSendPackages } from "../validators/SendPackagesValidator";
import { IStorageServiceFactory } from "../../Domain/services/IStorageServiceFactory";

export class StorageController {
    private readonly router = Router();

    constructor(private readonly serviceFactory: IStorageServiceFactory) {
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
            const userRole = req.headers['x-user-role'] as string || "";
            
            if (!userRole) {
                return res.status(400).json({ message: "User role nedostaje" });
            }

            const storageService = this.serviceFactory.getService(userRole);
            
            // Izvuci requestedPerfumeIds iz body-ja ako postoje
            const requestedPerfumeIds = req.body.requestedPerfumeIds as number[] | undefined;
            
            const result = await storageService.sendPackages(
                req.body.brojAmbalaza,
                requestedPerfumeIds
            );
            
            res.json({
                success: true,
                sentPackages: result,
                totalSent: result.length,
                serviceType: userRole.toUpperCase() === "SALES_MANAGER"  ? "Distribution" : "Magazine"
            });
        } catch (e) {
            console.error(" [Storage] sendPackages error:", (e as Error).message);
            res.status(500).json({ message: (e as Error).message });
        }
    };

    private getInfo = async (req: Request, res: Response) => {
        try {
            const userRole = req.headers['x-user-role'] as string || "";
            
            if (!userRole) {
                return res.status(400).json({ message: "User role nedostaje" });
            }

            const storageService = this.serviceFactory.getService(userRole);

            res.json({
                role: userRole,
                packagesPerShipment: storageService.getPackagesPerShipment(),
                timePerPackage: storageService.getTimePerPackage(),
                serviceType: userRole.toUpperCase() === "SALES_MANAGER" ? "Distribution" : "Magazine"
            });
        } catch (e) {
            console.error(" [Storage] getInfo error:", (e as Error).message);
            res.status(500).json({ message: (e as Error).message });
        }
    };

    getRouter(): Router {
        return this.router;
    }
}