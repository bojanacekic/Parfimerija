import { Router, Request, Response } from "express";
import { IWarehouseService } from "../../Domain/services/IWarehouseService";
import { validateCreateWarehouse, validateUpdateWarehouse } from "../validators/WarehouseValidator";

export class WarehouseController {
    private readonly router = Router();

    constructor(private readonly service: IWarehouseService) {
        this.initRoutes();
    }

    private initRoutes(): void {
        this.router.get("/warehouses", this.getAll);
        this.router.get("/warehouses/:id", this.getById);
        this.router.post("/warehouses", this.create);
        this.router.put("/warehouses/:id", this.update);
        this.router.delete("/warehouses/:id", this.delete);
        this.router.get("/warehouses/:id/capacity", this.getCapacity);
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
        const validation = validateCreateWarehouse(req.body);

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
        const validation = validateUpdateWarehouse(req.body);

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

    private getCapacity = async (req: Request, res: Response) => {
        try {
            const capacity = await this.service.getAvailableCapacity(Number(req.params.id));
            res.json({ warehouseId: Number(req.params.id), availableCapacity: capacity });
        } catch (e) {
            res.status(404).json({ message: (e as Error).message });
        }
    };

    getRouter(): Router {
        return this.router;
    }
}