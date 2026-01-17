import express from 'express';
import cors from 'cors';
import "reflect-metadata";
import { initialize_database } from './Database/InitializeConnection';
import dotenv from 'dotenv';
import { Repository } from 'typeorm';
import { User } from './Domain/models/User';
import { Db } from './Database/DbConnectionPool';
import { IAuthService } from './Domain/services/IAuthService';
import { AuthService } from './Services/AuthService';
import { AuthController } from './WebAPI/controllers/AuthController';
import { ILogerService } from './Domain/services/ILogerService';
import { LogerService } from './Services/LogerService';
import { IAuditingService } from './Domain/services/IAuditingService'; 
import { AuditingService } from './Services/AuditingService';
dotenv.config({ quiet: true });

const app = express();
app.use(express.json({limit:'50mb'}));
app.use(express.urlencoded({limit:'50mb', extended:true}));


const corsOrigin = process.env.CORS_ORIGIN ?? "*";
const corsMethods = process.env.CORS_METHODS?.split(",").map(m => m.trim()) ?? ["POST"];

app.use(cors({
  origin: corsOrigin,
  methods: corsMethods,
}));

app.use(express.json());

initialize_database();

const userRepository: Repository<User> = Db.getRepository(User);

const auditingService: IAuditingService = new AuditingService();
const authService: IAuthService = new AuthService(userRepository, auditingService);
const logerService: ILogerService = new LogerService();

const authController = new AuthController(authService, logerService);

app.use('/api/v1', authController.getRouter());

export default app;
