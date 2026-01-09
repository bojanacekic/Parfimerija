import { Router, Request, Response } from "express";
import { IPackageService } from "../../Domain/services/IPackageService";
import { validateCreatePackage, validateUpdatePackage } from "../validators/PackageValidator";
import { PackageStatus } from "../../Domain/enums/PackageStatus";

export class PackageController {
    private readonly router = Router();

    constructor(private readonly service: IPackageService) {
        this.initRoutes();
    }

    private initRoutes(): void {
        this.router.get("/packages", this.getAll);
        this.router.get("/packages/:id", this.getById);
        this.router.post("/packages", this.create);
        this.router.put("/packages/:id", this.update);
        this.router.delete("/packages/:id", this.delete);
        this.router.get("/packages/status/:status", this.getByStatus);
        this.router.get("/packages/warehouse/:warehouseId", this.getByWarehouse);
    }

    private getAll = async (_: Request, res: Response) => {
        try {
            res.json(await this.service.getAll());
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    private getById = async (req: Request, res: Response) => {
        try {
            res.json(await this.service.getById(Number(req.params.id)));
        } catch (e) {
            res.status(404).json({ message: (e as Error).message });
        }
    };

    private create = async (req: Request, res: Response) => {
        const validation = validateCreatePackage(req.body);

        if (!validation.success) {
            return res.status(400).json({ message: validation.message });
        }

        try {
            const result = await this.service.create(req.body);
            res.status(201).json(result);
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    private update = async (req: Request, res: Response) => {
        const validation = validateUpdatePackage(req.body);

        if (!validation.success) {
            return res.status(400).json({ message: validation.message });
        }

        try {
            const result = await this.service.update(Number(req.params.id), req.body);
            res.json(result);
        } catch (e) {
            res.status(404).json({ message: (e as Error).message });
        }
    };

    private delete = async (req: Request, res: Response) => {
        try {
            await this.service.delete(Number(req.params.id));
            res.status(204).send();
        } catch (e) {
            res.status(404).json({ message: (e as Error).message });
        }
    };

    private getByStatus = async (req: Request, res: Response) => {
    try {
        const raw = (req.params.status ?? "").toString().trim().toLowerCase();

        const allowed = Object.values(PackageStatus); 

        if (!allowed.includes(raw as PackageStatus)) {
        return res.status(400).json({
            message: "Nevažeći status ambalaže",
            allowedStatuses: allowed,
        });
        }

        res.json(await this.service.getByStatus(raw as PackageStatus));
    } catch (e) {
        res.status(500).json({ message: (e as Error).message });
    }
    };

    private getByWarehouse = async (req: Request, res: Response) => {
        try {
            res.json(await this.service.getByWarehouse(Number(req.params.warehouseId)));
        } catch (e) {
            res.status(500).json({ message: (e as Error).message });
        }
    };

    getRouter(): Router {
        return this.router;
    }
}