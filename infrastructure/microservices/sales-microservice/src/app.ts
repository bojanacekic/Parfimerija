import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { SalesController } from "./WebAPI/controllers/SalesController";
import { SalesService } from "./Services/SalesService";
import { StorageClient } from "./Services/StorageClient";
import { AuditingService } from "./Services/AuditingService";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET"];

app.use(cors({ origin: corsOrigin, methods: corsMethods }));
app.use(express.json());

export async function setupApp() {
  try {
    const storageBaseUrl =
      process.env.STORAGE_SERVICE_URL ?? "http://localhost:3006/api/v1";

    const storageClient = new StorageClient(storageBaseUrl);
    const auditing = new AuditingService(); // ✅ bez argumenta
    const salesService = new SalesService(storageClient, auditing); // ✅ 2 argumenta
    const salesController = new SalesController(salesService);

    app.use("/api/v1", salesController.getRouter());

    console.log("\x1b[32m[SalesService]\x1b[0m App setup complete");
    return app;
  } catch (error) {
    console.error("\x1b[31m[SalesService]\x1b[0m Setup error:", error);
    process.exit(1);
  }
}

export default app;
