import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { Db } from "./Database/DbConnectionPool";
import { SalesAnalysisReport } from "./Domain/models/SalesAnalysisReport";
import { FiscalReceipt } from "./Domain/models/FiscalReceipt";

import { SalesAnalysisService } from "./Services/SalesAnalysisService";
import { FiscalReceiptService } from "./Services/FiscalReceiptService";
import { AuditingService } from "./Services/AuditingService";
import { PdfExportService } from "./Services/PdfExportService";

import { SalesAnalysisController } from "./WebAPI/controllers/SalesAnalysisController";
import { FiscalReceiptController } from "./WebAPI/controllers/FiscalReceiptController";
import { IPdfExportService } from "./Domain/services/IPdfExportService";
import { ISalesAnalysisService } from "./Domain/services/ISalesAnalysisService";
import { IFiscalReceiptService } from "./Domain/services/IFiscalReceiptService";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map((m) => m.trim()) ?? ["GET", "POST"];

app.use(
  cors({
    origin: corsOrigin,
    methods: corsMethods,
  })
);

app.use(express.json());

export async function setupApp() {
  await Db.initialize();

  const auditing = new AuditingService();

  // Repos
  const reportRepo = Db.getRepository(SalesAnalysisReport);
  const receiptRepo = Db.getRepository(FiscalReceipt);

  // Services
  const pdf:IPdfExportService = new PdfExportService();
  const analysisService:ISalesAnalysisService = new SalesAnalysisService(reportRepo, receiptRepo, auditing, pdf);
  const receiptService:IFiscalReceiptService = new FiscalReceiptService(receiptRepo, auditing,pdf);

  // Controllers
  const analysisController = new SalesAnalysisController(analysisService);
  const receiptController = new FiscalReceiptController(receiptService);

  // Routes
  app.use("/api/v1", analysisController.getRouter());
  app.use("/api/v1", receiptController.getRouter());

  console.log("\x1b[32m[AnalyticsService]\x1b[0m App setup complete");
  return app;
}

export default app;
