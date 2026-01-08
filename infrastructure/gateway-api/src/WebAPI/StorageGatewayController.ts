import { Router, Request, Response } from "express";
import { StorageGatewayService } from "../Services/StorageGatewayService";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../Middlewares/authorization/AuthorizeMiddleware";

export class StorageGatewayController {
    private readonly router = Router();

    constructor(private readonly service: StorageGatewayService) {
        this.initRoutes();
    }

    private initRoutes() {
        // ==================== WAREHOUSE ROUTES ====================
        this.router.get("/storage/warehouses", authenticate, this.getAllWarehouses);
        this.router.get("/storage/warehouses/:id", authenticate, this.getWarehouseById);
        this.router.post("/storage/warehouses", authenticate, authorize("admin", "sales_manager"), this.createWarehouse);
        this.router.put("/storage/warehouses/:id", authenticate, authorize("admin", "sales_manager"), this.updateWarehouse);
        this.router.delete("/storage/warehouses/:id", authenticate, authorize("admin"), this.deleteWarehouse);
        this.router.get("/storage/warehouses/:id/capacity", authenticate, this.getWarehouseCapacity);

        // ==================== PACKAGE ROUTES ====================
        this.router.get("/storage/packages", authenticate, this.getAllPackages);
        this.router.get("/storage/packages/:id", authenticate, this.getPackageById);
        this.router.post("/storage/packages", authenticate, authorize("admin", "sales_manager"), this.createPackage);
        this.router.put("/storage/packages/:id", authenticate, authorize("admin", "sales_manager"), this.updatePackage);
        this.router.delete("/storage/packages/:id", authenticate, authorize("admin"), this.deletePackage);
        this.router.get("/storage/packages/status/:status", authenticate, this.getPackagesByStatus);
        this.router.get("/storage/packages/warehouse/:warehouseId", authenticate, this.getPackagesByWarehouse);

        // ==================== STORAGE SEND ROUTES ====================
        // Role-based na Storage mikroservisu - dostupno za sales_manager i seller
        this.router.post("/storage/send", authenticate, authorize("admin", "sales_manager", "seller"), this.sendPackages);
        this.router.get("/storage/info", authenticate, authorize("admin", "sales_manager", "seller"), this.getStorageInfo);
    }

    // ==================== WAREHOUSE HANDLERS ====================

    private getAllWarehouses = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getAllWarehouses(token));
        } catch (error: any) {
            console.error("Get all warehouses error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private getWarehouseById = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getWarehouseById(Number(req.params.id), token));
        } catch (error: any) {
            console.error("Get warehouse by ID error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private createWarehouse = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.status(201).json(await this.service.createWarehouse(req.body, token));
        } catch (error: any) {
            console.error("Create warehouse error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private updateWarehouse = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.updateWarehouse(Number(req.params.id), req.body, token));
        } catch (error: any) {
            console.error("Update warehouse error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private deleteWarehouse = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            await this.service.deleteWarehouse(Number(req.params.id), token);
            res.status(204).send();
        } catch (error: any) {
            console.error("Delete warehouse error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private getWarehouseCapacity = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getWarehouseCapacity(Number(req.params.id), token));
        } catch (error: any) {
            console.error("Get warehouse capacity error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    // ==================== PACKAGE HANDLERS ====================

    private getAllPackages = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getAllPackages(token));
        } catch (error: any) {
            console.error("Get all packages error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private getPackageById = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getPackageById(Number(req.params.id), token));
        } catch (error: any) {
            console.error("Get package by ID error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private createPackage = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.status(201).json(await this.service.createPackage(req.body, token));
        } catch (error: any) {
            console.error("Create package error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private updatePackage = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.updatePackage(Number(req.params.id), req.body, token));
        } catch (error: any) {
            console.error("Update package error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private deletePackage = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            await this.service.deletePackage(Number(req.params.id), token);
            res.status(204).send();
        } catch (error: any) {
            console.error("Delete package error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private getPackagesByStatus = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getPackagesByStatus(req.params.status, token));
        } catch (error: any) {
            console.error("Get packages by status error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    private getPackagesByWarehouse = async (req: Request, res: Response) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            res.json(await this.service.getPackagesByWarehouse(Number(req.params.warehouseId), token));
        } catch (error: any) {
            console.error("Get packages by warehouse error:", error.message);
            res.status(error.response?.status || 500).json({ message: error.message });
        }
    };

    // ==================== STORAGE SEND HANDLERS ====================

    private getStorageInfo = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const userRole = req.user?.role; // ← Gateway već ima dekodovan user
        res.json(await this.service.getStorageInfo(token, userRole));
    } catch (error: any) {
        console.error("Get storage info error:", error.message);
        res.status(error.response?.status || 500).json({ message: error.message });
    }
};

private sendPackages = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const userRole = req.user?.role; // ← Gateway već ima dekodovan user
        res.json(await this.service.sendPackages(req.body, token, userRole));
    } catch (error: any) {
        console.error("Send packages error:", error.message);
        res.status(error.response?.status || 500).json({ message: error.message });
    }
};

    getRouter() {
        return this.router;
    }
}