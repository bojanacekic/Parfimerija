import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { Db } from "./Database/DbConnectionPool";
import { PerformanceReport } from "./Domain/models/PerformanceReport";

import { PerformanceAnalysisService } from "./Services/PerformanceAnalysisService";
import { AuditingService } from "./Services/AuditingService";
import { PdfExportService } from "./Services/PdfExportService";

import { PerformanceAnalysisController } from "./WebAPI/controllers/PerformanceAnalysisController";
import { IAuditingService } from "./Domain/services/IAuditingService";
import { IPdfExportService } from "./Domain/services/IPdfExportService";
import { IPerformanceAnalysisService } from "./Domain/services/IPerformanceAnalysisService";

dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.CORS_ORIGIN,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (origin.startsWith("file://")) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods:
      process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET", "POST"],
    credentials: true,
  })
);

app.use(express.json());

export async function setupApp() {
  await Db.initialize();

  
  const auditingService : IAuditingService = new AuditingService();
  const pdfService  = new PdfExportService();
  const reportRepo = Db.getRepository(PerformanceReport);
  const performanceService : IPerformanceAnalysisService= new PerformanceAnalysisService(
    reportRepo,
    auditingService,
    pdfService
  );
  const performanceController = new PerformanceAnalysisController(performanceService);

  app.use("/api/v1", performanceController.getRouter());

  app.get("/health", (_, res) => {
    res.json({ status: "OK", service: "performance-analysis" });
  });

  console.log("\x1b[32m[PerformanceService]\x1b[0m App setup complete");
  return app;
}

export default app;