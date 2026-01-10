import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { Db } from "./Database/DbConnectionPool";
import { SalesAnalysisReport } from "./Domain/models/SalesAnalysisReport";
import { SalesAnalysisService } from "./Services/SalesAnalysisService";
import { SalesAnalysisController } from "./WebAPI/controllers/SalesAnalysisController";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods =
  process.env.CORS_METHODS?.split(",").map(m => m.trim()) ?? ["GET","POST"];

app.use(cors({
  origin: corsOrigin,
  methods: corsMethods
}));

app.use(express.json());

export async function setupApp() {
  await Db.initialize();

  const reportRepo = Db.getRepository(SalesAnalysisReport);
  const service = new SalesAnalysisService(reportRepo);
  const controller = new SalesAnalysisController(service);

  app.use("/api/v1", controller.getRouter());

  console.log("\x1b[32m[AnalyticsService]\x1b[0m App setup complete");
  return app;
}

export default app;