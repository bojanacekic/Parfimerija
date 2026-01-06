import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { IGatewayService } from './Domain/services/IGatewayService';
import { GatewayService } from './Services/GatewayService';
import { GatewayController } from './WebAPI/GatewayController';
import { AuditGatewayService } from './Services/AuditGatewayService';
import { AuditController } from './WebAPI/AuditController';
import { ProductionGateWayController } from './WebAPI/ProductionGateWayController';
import { ProductionGatewayService } from './Services/ProductionGatewayService';
import { ProcessingGatewayService } from './Services/ProcessingGatewayService';
import { ProcessingGatewayController } from './WebAPI/ProcessingGatewayController';
import { StorageGatewayService } from './Services/StorageGatewayService';
import { StorageGatewayController } from './WebAPI/StorageGatewayController';

dotenv.config({ quiet: true });

const app = express();

// Read CORS settings from environment
const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods = process.env.CORS_METHODS?.split(",").map(m => m.trim()) ?? ["POST"];

// Protected microservice from unauthorized access
app.use(cors({
  origin: corsOrigin,
  methods: corsMethods,
}));

app.use(express.json());

// Services
const gatewayService: IGatewayService = new GatewayService();

const auditGatewayService = new AuditGatewayService();

const productionGatewayService = new ProductionGatewayService();

const processingGatewayService = new ProcessingGatewayService();

const storageGatewayService = new StorageGatewayService();
// WebAPI routes
const gatewayController = new GatewayController(gatewayService);

const auditController = new AuditController(auditGatewayService);

const productionController = new ProductionGateWayController(productionGatewayService);

const processingController = new ProcessingGatewayController(processingGatewayService);

const storageController = new StorageGatewayController(storageGatewayService);

// Registering routes
app.use("/api/v1/processing", processingController.getRouter());
app.use('/api/v1', gatewayController.getRouter());
app.use('/api/v1', auditController.getRouter());
app.use("/api/v1", productionController.getRouter());
app.use('/api/v1', storageController.getRouter());

export default app;