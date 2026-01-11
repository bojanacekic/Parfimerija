import { Request, Response, Router } from "express";
import axios from "axios";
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
    // ==================
    // AUTH ROUTES
    // ==================
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));

    // OAuth start (redirect to provider)
    this.router.get("/auth/oauth/google", this.oauthGoogleStart.bind(this));
    this.router.get("/auth/oauth/github", this.oauthGithubStart.bind(this));

    // OAuth callback (from provider)
    this.router.get("/auth/oauth/google/callback", this.oauthGoogleCallback.bind(this));
    this.router.get("/auth/oauth/github/callback", this.oauthGithubCallback.bind(this));

    // ==================
    // USER ROUTES
    // ==================
    this.router.get(
      "/users", 
      authenticate, 
      authorize("ADMIN"), 
      this.getAllUsers.bind(this)
    );
    
    this.router.get(
      "/users/:id", 
      authenticate, 
      authorize("ADMIN", "SELLER", "SALES_MANAGER"), 
      this.getUserById.bind(this)
    );
  }

  // ==========================================
  // AUTH - LOGIN & REGISTER
  // ==========================================
  
  private async login(req: Request, res: Response): Promise<void> {
    try {
      const data: LoginUserDTO = req.body;
      const result = await this.gatewayService.login(data);
      res.status(200).json(result);
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ 
        success: false, 
        message: (err as Error).message 
      });
    }
  }

  private async register(req: Request, res: Response): Promise<void> {
    try {
      const data: RegistrationUserDTO = req.body;
      const result = await this.gatewayService.register(data);
      res.status(200).json(result);
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ 
        success: false, 
        message: (err as Error).message 
      });
    }
  }

  // ==========================================
  // OAUTH - START (Redirect to Google/GitHub)
  // ==========================================

  private async oauthGoogleStart(_req: Request, res: Response): Promise<void> {
    try {
      const url = this.gatewayService.getGoogleOAuthStartUrl();
      console.log("Gateway: Redirecting to Google OAuth:", url);
      res.redirect(url);
    } catch (err) {
      console.error("OAuth Google start error:", err);
      res.status(500).json({ 
        success: false, 
        message: "Failed to initiate Google OAuth" 
      });
    }
  }

  private async oauthGithubStart(_req: Request, res: Response): Promise<void> {
    try {
      const url = this.gatewayService.getGithubOAuthStartUrl();
      console.log("Gateway: Redirecting to GitHub OAuth:", url);
      res.redirect(url);
    } catch (err) {
      console.error("OAuth GitHub start error:", err);
      res.status(500).json({ 
        success: false, 
        message: "Failed to initiate GitHub OAuth" 
      });
    }
  }

  // ==========================================
  // OAUTH - CALLBACK (From Google/GitHub)
  // ==========================================

  private async oauthGoogleCallback(req: Request, res: Response): Promise<void> {
    try {
      const code = String(req.query.code ?? "");
      
      if (!code) {
        console.error("Gateway: Google OAuth callback - missing code");
        res.status(400).json({ 
          success: false, 
          message: "Authorization code missing" 
        });
        return;
      }

      console.log("Gateway: Google OAuth callback received, code:", code.substring(0, 10) + "...");

      // ✅ Forward code to Auth microservice
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_API}/auth/oauth/google/callback`,
        {
          params: { code },
          headers: {
            'x-gateway-secret': process.env.GATEWAY_SECRET
          },
          maxRedirects: 0,
          validateStatus: (status) => status >= 200 && status < 400
        }
      );

      console.log("Gateway: Auth service response status:", response.status);

      // ✅ If Auth service returns JSON with token
      if (response.data && response.data.token) {
        const clientRedirect = process.env.CLIENT_REDIRECT_URL!;
        const url = new URL(clientRedirect);
        url.searchParams.set("token", response.data.token);
        
        console.log("Gateway: Redirecting to client with token");
        res.redirect(url.toString());
        return;
      }

      // ✅ If Auth service returns a redirect (302)
      if (response.status === 302 && response.headers.location) {
        console.log("Gateway: Forwarding Auth service redirect");
        res.redirect(response.headers.location);
        return;
      }

      console.error("Gateway: Unexpected response from Auth service");
      res.status(500).json({ 
        success: false, 
        message: "OAuth authentication failed" 
      });
      
    } catch (error: any) {
      console.error("Gateway: OAuth Google callback error:", error.response?.data || error.message);
      res.status(500).json({ 
        success: false, 
        message: "OAuth callback failed",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  private async oauthGithubCallback(req: Request, res: Response): Promise<void> {
    try {
      const code = String(req.query.code ?? "");
      const state = String(req.query.state ?? "");
      
      if (!code) {
        console.error("Gateway: GitHub OAuth callback - missing code");
        res.status(400).json({ 
          success: false, 
          message: "Authorization code missing" 
        });
        return;
      }

      console.log("Gateway: GitHub OAuth callback received, code:", code.substring(0, 10) + "...");

      // ✅ Forward code to Auth microservice
      const response = await axios.get(
        `${process.env.AUTH_SERVICE_API}/auth/oauth/github/callback`,
        {
          params: { code, state },
          headers: {
            'x-gateway-secret': process.env.GATEWAY_SECRET
          },
          maxRedirects: 0,
          validateStatus: (status) => status >= 200 && status < 400
        }
      );

      console.log("Gateway: Auth service response status:", response.status);

      // ✅ If Auth service returns JSON with token
      if (response.data && response.data.token) {
        const clientRedirect = process.env.CLIENT_REDIRECT_URL!;
        const url = new URL(clientRedirect);
        url.searchParams.set("token", response.data.token);
        
        console.log("Gateway: Redirecting to client with token");
        res.redirect(url.toString());
        return;
      }

      // ✅ If Auth service returns a redirect (302)
      if (response.status === 302 && response.headers.location) {
        console.log("Gateway: Forwarding Auth service redirect");
        res.redirect(response.headers.location);
        return;
      }

      console.error("Gateway: Unexpected response from Auth service");
      res.status(500).json({ 
        success: false, 
        message: "OAuth authentication failed" 
      });
      
    } catch (error: any) {
      console.error("Gateway: OAuth GitHub callback error:", error.response?.data || error.message);
      res.status(500).json({ 
        success: false, 
        message: "OAuth callback failed",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==========================================
  // USERS
  // ==========================================

  private async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.gatewayService.getAllUsers();
      res.status(200).json(users);
    } catch (err) {
      console.error("Get all users error:", err);
      res.status(500).json({ 
        message: (err as Error).message 
      });
    }
  }

  private async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        res.status(400).json({ message: "Invalid user ID" });
        return;
      }
      
      // ✅ Admin can see any user, others can only see themselves
      if (req.user?.role !== "ADMIN" && req.user?.id !== id) {
        res.status(403).json({ 
          message: "Forbidden: You can only access your own data" 
        });
        return;
      }

      const user = await this.gatewayService.getUserById(id);
      res.status(200).json(user);
    } catch (err) {
      console.error("Get user by ID error:", err);
      res.status(404).json({ 
        message: (err as Error).message 
      });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}