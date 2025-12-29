import express from "express";
import cors from "cors";

import { ProductionService } from "./Services/ProductionService";
import { AuditingService } from "./Services/AuditingService";
import { ProductionController } from "./WebAPI/controllers/ProductionController";

const app = express();

app.use(cors());
app.use(express.json());

// Services
const auditService = new AuditingService();
const productionService = new ProductionService(auditService);

// Controller
const productionController = new ProductionController(productionService);

// Routes
app.use("/api/v1/production", productionController.getRouter());

export default app;
