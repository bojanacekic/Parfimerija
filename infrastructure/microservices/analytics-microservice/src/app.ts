import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { Db } from "./Database/DbConnectionPool";
import { FiscalReceipt } from "./Domain/models/FiscalReceipt";
import { FiscalReceiptService } from "./Services/FiscalReceiptService";
import { FiscalReceiptController } from "./WebAPI/controllers/FiscalReceiptController";
import { AuditingService } from "./Services/AuditingService";

dotenv.config();

const app = express();

// CORS
const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map(m => m.trim()) ?? ["GET"];

app.use(cors({
  origin: corsOrigin,
  methods: corsMethods
}));

app.use(express.json());

// Database init
Db.initialize()
  .then(() => console.log("\x1b[32m[AnalyticsDB]\x1b[0m Connected"))
  .catch(err => console.error("\x1b[31m[AnalyticsDB]\x1b[0m Error:", err));

// Services
const auditingService = new AuditingService();
const receiptService = new FiscalReceiptService(
  Db.getRepository(FiscalReceipt),
  auditingService
);

// Controllers
const receiptController = new FiscalReceiptController(receiptService);

// Routes
app.use("/api/v1", receiptController.getRouter());

export default app;