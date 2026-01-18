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
import { StorageServiceFactory } from "./Services/StorageServiceFactory";
import { WarehouseController } from "./WebAPI/controllers/WarehouseController";
import { PackageController } from "./WebAPI/controllers/PackageController";
import { StorageController } from "./WebAPI/controllers/StorageController";
import { AuditingService } from "./Services/AuditingService";
import { IAuditingService } from "./Domain/services/IAuditingService";
import { IWarehouseService } from "./Domain/services/IWarehouseService";
import { IPackageService } from "./Domain/services/IPackageService";
import { IStorageServiceFactory } from "./Domain/services/IStorageServiceFactory";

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
        const auditingService : IAuditingService = new AuditingService();
        const warehouseService : IWarehouseService = new WarehouseService( warehouseRepo, auditingService);
        const packageService : IPackageService = new PackageService( packageRepo, auditingService);
        
        const storageServiceFactory : IStorageServiceFactory= new StorageServiceFactory( packageRepo, auditingService);

        // Controllers
        const warehouseController = new WarehouseController(warehouseService);
        const packageController = new PackageController(packageService);
        const storageController = new StorageController(storageServiceFactory);

        // Routes
        app.use("/api/v1", warehouseController.getRouter());
        app.use("/api/v1", packageController.getRouter());
        app.use("/api/v1", storageController.getRouter());

        console.log("\x1b[32m[StorageService]\x1b[0m App setup complete (Role-based DI enabled)");

        return app;
    } catch (error) {
        console.error("\x1b[31m[StorageService]\x1b[0m Setup error:", error);
        process.exit(1);
    }
}

export default app;