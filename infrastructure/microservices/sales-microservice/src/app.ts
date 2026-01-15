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

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods = process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET"];

app.use(cors({ origin: corsOrigin, methods: corsMethods }));
app.use(express.json());

export async function setupApp() {
  try {
    console.log("\x1b[33m[SalesService]\x1b[0m Starting app setup...");

    await initialize_database();
    const storageBaseUrl = process.env.STORAGE_SERVICE_URL ?? "http://localhost:3006/api/v1";
    const processingBaseUrl = process.env.PROCESSING_SERVICE_URL ?? "http://localhost:3003/api/v1";
    const analyticsBaseUrl = process.env.ANALYTICS_SERVICE_URL ?? "http://localhost:3008/api/v1";

    console.log("\x1b[36m[SalesService]\x1b[0m Service URLs:");
    console.log(`  - Storage:    ${storageBaseUrl}`);
    console.log(`  - Processing: ${processingBaseUrl}`);
    console.log(`  - Analytics:  ${analyticsBaseUrl}`);

    const storageClient = new StorageClient(storageBaseUrl);
    const processingClient = new ProcessingClient(processingBaseUrl);
    const analyticsClient = new AnalyticsClient(analyticsBaseUrl);
    const auditingService = new AuditingService();

    console.log("\x1b[32m[SalesService]\x1b[0m ✓ External clients initialized");

    const catalogService = new CatalogService(processingClient);
    
    const salesService = new SalesService(
      storageClient,
      analyticsClient,
      catalogService,
      processingClient,
      auditingService
    );

    console.log("\x1b[32m[SalesService]\x1b[0m ✓ Business services initialized");

    const salesController = new SalesController(salesService, catalogService);

    console.log("\x1b[32m[SalesService]\x1b[0m ✓ Controllers initialized");

    app.use("/api/v1", salesController.getRouter());

    console.log("\x1b[32m[SalesService]\x1b[0m ✓ Routes registered");

    app.get("/health", (req, res) => {
      res.status(200).json({
        service: "sales-microservice",
        status: "healthy",
        timestamp: new Date().toISOString(),
        dependencies: {
          storage: storageBaseUrl,
          processing: processingBaseUrl,
          analytics: analyticsBaseUrl
        }
      });
    });

    console.log("\x1b[32m[SalesService]\x1b[0m ✓ Health check endpoint ready");
    console.log("\x1b[32m[SalesService]\x1b[0m App setup complete!\n");

    return app;
  } catch (error) {
    console.error("\x1b[31m[SalesService]\x1b[0m ❌ Setup error:", error);
    process.exit(1);
  }
}

export default app;
 