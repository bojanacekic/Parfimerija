import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initialize_database } from "./Database/InitializeConnection";
import { Db } from "./Database/DbConnectionPool";
import { Warehouse } from "./Domain/models/Warehouse";
import { Package } from "./Domain/models/Package";
import { WarehouseService } from "./Services/WarehouseService";
import { PackageService } from "./Services/PackageService";
import { DistributionWarehouseService } from "./Services/DistributionWarehouseService";
import { WarehouseController } from "./WebAPI/controllers/WarehouseController";
import { PackageController } from "./WebAPI/controllers/PackageController";
import { StorageController } from "./WebAPI/controllers/StorageController";
import { MagazineWarehouseService } from "./Services/MagazineWarehouseService";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods = process.env.CORS_METHODS?.split(",").map(m => m.trim()) ?? ["GET"];
app.use(cors({ origin: corsOrigin, methods: corsMethods }));

app.use(express.json());

export async function setupApp() {
    try {
        if (!Db.isInitialized) {
            await initialize_database();
        }

        // Repositories
        const warehouseRepo = Db.getRepository(Warehouse);
        const packageRepo = Db.getRepository(Package);

        // Services
        const warehouseService = new WarehouseService(warehouseRepo);
        const packageService = new PackageService(packageRepo);
        const distributionService = new DistributionWarehouseService(packageRepo);
        const magazineService = new MagazineWarehouseService(packageRepo);

        // Controllers
        const warehouseController = new WarehouseController(warehouseService);
        const packageController = new PackageController(packageService);
        
        // Dva storage kontrolera - jedan za distribution, jedan za magazine
        const distributionController = new StorageController(distributionService);
        const magazineController = new StorageController(magazineService);

        // Routes
        app.use("/api/v1", warehouseController.getRouter());
        app.use("/api/v1", packageController.getRouter());
        
        // Storage rute sa različitim prefiksima
        app.use("/api/v1/storage/distribution", distributionController.getRouter());
        app.use("/api/v1/storage/magazine", magazineController.getRouter());

        console.log("\x1b[32m[StorageService]\x1b[0m App setup complete");

        return app;
    } catch (error) {
        console.error("\x1b[31m[StorageService]\x1b[0m Setup error:", error);
        process.exit(1);
    }
}

export default app;