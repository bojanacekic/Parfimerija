import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import "reflect-metadata";

import { initialize_database } from "./Database/InitializeConnection";
import { ProcessingService } from "./Services/ProcessingService";
import { ProcessingController } from "./WebAPI/controllers/ProcessingController";

dotenv.config({ quiet: true });

const app = express();

app.use(cors());
app.use(express.json());

initialize_database();

const processingService = new ProcessingService();
const processingController = new ProcessingController(processingService);

app.use("/api/v1/processing", processingController.getRouter());

export default app;
