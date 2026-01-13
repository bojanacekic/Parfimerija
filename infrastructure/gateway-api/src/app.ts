import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { AuditGatewayService } from "./Services/AuditServices/AuditGatewayService";
import { AuditController } from "./WebAPI/AuditControllers/AuditController";

import { ProductionGateWayController } from "./WebAPI/ProductionGateWayController";
import { ProductionGatewayService } from "./Services/ProductionGatewayService";

import { ProcessingGatewayService } from "./Services/ProcessingGatewayService";
import { ProcessingGatewayController } from "./WebAPI/ProcessingGatewayController";

import { StorageGatewayService } from "./Services/StorageGatewayService";
import { StorageGatewayController } from "./WebAPI/StorageGatewayController";

import { SalesGatewayService } from "./Services/SalesGatewayService";
import { SalesGatewayController } from "./WebAPI/SalesGatewayController";

import { AnalyticsGatewayService } from "./Services/AnalyticsGatewayService";
import { AnalyticsGatewayController } from "./WebAPI/AnalyticsGatewayController";

import { PerformanceGatewayService } from "./Services/PerformanceGatewayService";
import { PerformanceGatewayController } from "./WebAPI/PerformanceGatewayController";
import { AuthGatewayService } from "./Services/AuthServices/AuthGatewayService";
import { UserGatewayService } from "./Services/UserServices/UserGatewayService";
import { AuthGatewayController } from "./WebAPI/AuthControllers/AuthGatewayController";
import { UserGatewayController } from "./WebAPI/UserControllers/UserGatewayController";

dotenv.config({ quiet: true });

const requiredEnvVars = [
  "JWT_SECRET",
  "GATEWAY_SECRET",
  "AUTH_SERVICE_API",
  "USER_SERVICE_API",
  "CLIENT_REDIRECT_URL",
  "PERFORMANCE_SERVICE_API",
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET", "POST", "PUT", "DELETE"];

app.use(
  cors({
    origin: corsOrigin.split(",").map(o => o.trim()),
    methods: corsMethods,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-gateway-secret']
  })
);

app.use(express.json());

app.get("/__debug", (_req, res) => {
  res.json({ 
    ok: true, 
    msg: "Gateway is running", 
    time: new Date().toISOString(),
    version: "1.0.0"
  });
});

const authGatewayService = new AuthGatewayService();
const userGatewayService = new UserGatewayService();
const auditGatewayService = new AuditGatewayService();
const productionGatewayService = new ProductionGatewayService();
const processingGatewayService = new ProcessingGatewayService();
const storageGatewayService = new StorageGatewayService();
const salesGatewayService = new SalesGatewayService();
const analyticsGatewayService = new AnalyticsGatewayService();
const performanceGatewayService = new PerformanceGatewayService();

const authController = new AuthGatewayController(authGatewayService);
const userController = new UserGatewayController(userGatewayService);
const auditController = new AuditController(auditGatewayService);
const productionController = new ProductionGateWayController(productionGatewayService);
const processingController = new ProcessingGatewayController(processingGatewayService);
const storageController = new StorageGatewayController(storageGatewayService);
const salesController = new SalesGatewayController(salesGatewayService);
const analyticsController = new AnalyticsGatewayController(analyticsGatewayService);
const performanceController = new PerformanceGatewayController(performanceGatewayService);

app.use("/api/v1/processing", processingController.getRouter());
app.use('/api/v1', authController.getRouter());
app.use('/api/v1', userController.getRouter());
app.use("/api/v1", auditController.getRouter());
app.use("/api/v1", productionController.getRouter());
app.use("/api/v1", storageController.getRouter());
app.use("/api/v1/sales", salesController.getRouter());
app.use("/api/v1/analytics", analyticsController.getRouter());
app.use("/api/v1/performance", performanceController.getRouter());

app.use((_req, res) => {
  res.status(404).json({ 
    success: false, 
    message: "Route not found" 
  });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Global error handler:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

export default app;