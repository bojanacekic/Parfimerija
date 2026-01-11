import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { IGatewayService } from "./Domain/services/IGatewayService";
import { GatewayService } from "./Services/GatewayService";
import { GatewayController } from "./WebAPI/GatewayController";

import { AuditGatewayService } from "./Services/AuditGatewayService";
import { AuditController } from "./WebAPI/AuditController";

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

dotenv.config({ quiet: true });

// ✅ Validacija obaveznih environment varijabli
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

// Read CORS settings from environment
const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET", "POST", "PUT", "DELETE"];

// ✅ CORS sa credentials za OAuth
app.use(
  cors({
    origin: corsOrigin.split(",").map(o => o.trim()),
    methods: corsMethods,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-gateway-secret']
  })
);

app.use(express.json());

// ✅ Health check endpoint
app.get("/__debug", (_req, res) => {
  res.json({ 
    ok: true, 
    msg: "Gateway is running", 
    time: new Date().toISOString(),
    version: "1.0.0"
  });
});

// Services
const gatewayService: IGatewayService = new GatewayService();
const auditGatewayService = new AuditGatewayService();
const productionGatewayService = new ProductionGatewayService();
const processingGatewayService = new ProcessingGatewayService();
const storageGatewayService = new StorageGatewayService();
const salesGatewayService = new SalesGatewayService();
const analyticsGatewayService = new AnalyticsGatewayService();
const performanceGatewayService = new PerformanceGatewayService();

// Controllers
const gatewayController = new GatewayController(gatewayService);
const auditController = new AuditController(auditGatewayService);
const productionController = new ProductionGateWayController(productionGatewayService);
const processingController = new ProcessingGatewayController(processingGatewayService);
const storageController = new StorageGatewayController(storageGatewayService);
const salesController = new SalesGatewayController(salesGatewayService);
const analyticsController = new AnalyticsGatewayController(analyticsGatewayService);
const performanceController = new PerformanceGatewayController(performanceGatewayService);

// Registering routes
app.use("/api/v1/processing", processingController.getRouter());
app.use("/api/v1", gatewayController.getRouter());
app.use("/api/v1", auditController.getRouter());
app.use("/api/v1", productionController.getRouter());
app.use("/api/v1", storageController.getRouter());
app.use("/api/v1/sales", salesController.getRouter());
app.use("/api/v1/analytics", analyticsController.getRouter());
app.use("/api/v1/performance", performanceController.getRouter());

// ✅ 404 handler
app.use((_req, res) => {
  res.status(404).json({ 
    success: false, 
    message: "Route not found" 
  });
});

// ✅ Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Global error handler:", err);
  res.status(500).json({ 
    success: false, 
    message: "Internal server error",
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;