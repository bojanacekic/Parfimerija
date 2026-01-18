import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { SalesController } from "./WebAPI/controllers/SalesController";
import { SalesService } from "./Services/SalesService";
import { CatalogService } from "./Services/CatalogService";
import { StorageClient } from "./Services/StorageClient";
import { ProcessingClient } from "./Services/ProccessingClient";
import { AnalyticsClient } from "./Services/AnalyticsClient";
import { AuditingService } from "./Services/AuditingService";
import { initialize_database } from "./Database/InitializeConnection";
import { IStorageClient } from "./Domain/services/IStorageClient";
import { IProcessingClient } from "./Domain/services/IProcessingClient";
import { IAnalyticsClient } from "./Domain/services/IAnalyticsClient";
import { IAuditingService } from "./Domain/services/IAuditingService";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET"];

app.use(cors({ origin: corsOrigin, methods: corsMethods }));
app.use(express.json());

export async function setupApp() {
  try {
    await initialize_database();

    const storageBaseUrl =
      process.env.STORAGE_SERVICE_URL ?? "http://localhost:3006/api/v1";
    const processingBaseUrl =
      process.env.PROCESSING_SERVICE_URL ?? "http://localhost:3004/api/v1";
    const analyticsBaseUrl =
      process.env.ANALYTICS_SERVICE_URL ?? "http://localhost:3008/api/v1";

    const storageClient : IStorageClient= new StorageClient(storageBaseUrl);
    const processingClient : IProcessingClient= new ProcessingClient(processingBaseUrl);
    const analyticsClient : IAnalyticsClient = new AnalyticsClient(analyticsBaseUrl);
    const auditingService : IAuditingService = new AuditingService();

    const catalogService = new CatalogService(processingClient, storageClient);

    const salesService = new SalesService(
      storageClient,
      analyticsClient,
      catalogService,
      processingClient,
      auditingService
    );

    const salesController = new SalesController(salesService, catalogService);

    app.use("/api/v1", salesController.getRouter());

    app.get("/health", (_req, res) => {
      res.status(200).json({
        service: "sales-microservice",
        status: "healthy",
        timestamp: new Date().toISOString(),
        dependencies: {
          storage: storageBaseUrl,
          processing: processingBaseUrl,
          analytics: analyticsBaseUrl,
        },
      });
    });

    return app;
  } catch {
    process.exit(1);
  }
}

export default app;
