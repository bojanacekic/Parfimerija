import { Request, Response, Router } from "express";
import { IGatewayService } from "../Domain/services/IGatewayService";
import { LoginUserDTO } from "../Domain/DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../Domain/DTOs/RegistrationUserDTO";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../Middlewares/authorization/AuthorizeMiddleware";

export class GatewayController {
  private readonly router: Router;

  constructor(private readonly gatewayService: IGatewayService) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    
    // AUTH 
    
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));

    // OAuth start 
    this.router.get("/auth/oauth/google", this.oauthGoogleStart.bind(this));
    this.router.get("/auth/oauth/github", this.oauthGithubStart.bind(this));

    // OAuth callback 
    this.router.get("/auth/oauth/google/callback", this.oauthGoogleCallback.bind(this));
    this.router.get("/auth/oauth/github/callback", this.oauthGithubCallback.bind(this));

   
    // USERS 
    
    this.router.get("/users", authenticate, authorize("ADMIN"), this.getAllUsers.bind(this));
    this.router.get("/users/:id", authenticate, authorize("ADMIN", "SELLER", "SALES_MANAGER"), this.getUserById.bind(this));
  }

  
  // AUTH
 
  private async login(req: Request, res: Response): Promise<void> {
    try {
      const data: LoginUserDTO = req.body;
      const result = await this.gatewayService.login(data);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).json({ success: false, message: (err as Error).message });
    }
  }

  private async register(req: Request, res: Response): Promise<void> {
    try {
      const data: RegistrationUserDTO = req.body;
      const result = await this.gatewayService.register(data);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).json({ success: false, message: (err as Error).message });
    }
  }

  // OAuth START
  private async oauthGoogleStart(_req: Request, res: Response): Promise<void> {
    const url = this.gatewayService.getGoogleOAuthStartUrl();
    res.redirect(url);
  }

  private async oauthGithubStart(_req: Request, res: Response): Promise<void> {
    const url = this.gatewayService.getGithubOAuthStartUrl();
    res.redirect(url);
  }

  // OAuth CALLBACK
  private async oauthGoogleCallback(req: Request, res: Response): Promise<void> {
  const code = String(req.query.code ?? "");
  const authBase = process.env.AUTH_SERVICE_API ?? "";
  res.redirect(`${authBase}/auth/oauth/google/callback?code=${encodeURIComponent(code)}`);
}

private async oauthGithubCallback(req: Request, res: Response): Promise<void> {
  const code = String(req.query.code ?? "");
  const state = String(req.query.state ?? "");
  const authBase = process.env.AUTH_SERVICE_API ?? "";
  res.redirect(
    `${authBase}/auth/oauth/github/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`
  );
}

  // --------------------
  // USERS
  // --------------------
  private async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.gatewayService.getAllUsers();
      res.status(200).json(users);
    } catch (err) {
      res.status(500).json({ message: (err as Error).message });
    }
  }

  private async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (!req.user || req.user.id !== id) {
        res.status(401).json({ message: "You can only access your own data!" });
        return;
      }

      const user = await this.gatewayService.getUserById(id);
      res.status(200).json(user);
    } catch (err) {
      res.status(404).json({ message: (err as Error).message });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}