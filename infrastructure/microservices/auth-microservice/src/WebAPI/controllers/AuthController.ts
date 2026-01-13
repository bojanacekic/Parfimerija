import { Request, Response, Router } from 'express';
import jwt from "jsonwebtoken";
import axios from "axios";
import crypto from "crypto";
import { IAuthService } from '../../Domain/services/IAuthService';
import { LoginUserDTO } from '../../Domain/DTOs/LoginUserDTO';
import { RegistrationUserDTO } from '../../Domain/DTOs/RegistrationUserDTO';
import { OAuthUserDTO } from '../../Domain/DTOs/OAuthUserDTO';
import { AuthProvider } from '../../Domain/enums/AuthProvider';
import { validateLoginData } from '../validators/LoginValidator';
import { validateRegistrationData } from '../validators/RegisterValidator';
import { ILogerService } from '../../Domain/services/ILogerService';

export class AuthController {
  private router: Router;
  private authService: IAuthService;
  private readonly logerService: ILogerService;

  constructor(authService: IAuthService, logerService: ILogerService) {
    this.router = Router();
    this.authService = authService;
    this.logerService = logerService;
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/auth/login', this.login.bind(this));
    this.router.post('/auth/register', this.register.bind(this));
    
    // GOOGLE
  this.router.get('/auth/oauth/google', this.googleStart.bind(this));
  this.router.get('/auth/oauth/google/callback', this.googleCallback.bind(this));

  // GITHUB (ako si dodao metode)
  this.router.get('/auth/oauth/github', this.githubStart.bind(this));
  this.router.get('/auth/oauth/github/callback', this.githubCallback.bind(this));
  }

  /**
   * POST /api/v1/auth/login
   * Authenticates a userData?
   */
  private async login(req: Request, res: Response): Promise<void> {
    try {
      this.logerService.log("Login request received");

      const data: LoginUserDTO = req.body as LoginUserDTO;

      // Validate login input
      const validation = validateLoginData(data);
      if (!validation.success) {
        res.status(400).json({ success: false, message: validation.message });
        return;
      }

      const result = await this.authService.login(data);

      if (result.authenificated) {
        const token = jwt.sign(
          { id: result.userData?.id, username: result.userData?.username, role: result.userData?.role },
          process.env.JWT_SECRET ?? "",
          { expiresIn: '6h' }
        );

        res.status(200).json({ success: true, token });
      } else {
        res.status(401).json({ success: false, message: "Invalid credentials!" });
      }
    } catch (error) {
      this.logerService.log(error as string)
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  /**
   * POST /api/v1/auth/register
   * Registers a new userData?
   */
  private async register(req: Request, res: Response): Promise<void> {
    try {
      this.logerService.log("Registration request received");

      const data: RegistrationUserDTO = req.body as RegistrationUserDTO;

      // Validate registration input
      const validation = validateRegistrationData(data);
      if (!validation.success) {
        res.status(400).json({ success: false, message: validation.message });
        return;
      }

      const result = await this.authService.register(data);

      if (result.authenificated) {
        const token = jwt.sign(
          { id: result.userData?.id, username: result.userData?.username, role: result.userData?.role },
          process.env.JWT_SECRET ?? "",
          { expiresIn: '6h' }
        );

        res.status(201).json({ success: true, message: "Registration successful", token });
      } else {
        res.status(400).json({ success: false, message: "Registration failed. Username or email may already exist." });
      }
    } catch (error) {
      this.logerService.log(error as string)
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

   
  // GOOGLE OAUTH
 

  private async googleStart(req: Request, res: Response): Promise<void> {
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");

    url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID ?? "");
    url.searchParams.set("redirect_uri", process.env.GOOGLE_REDIRECT_URI ?? "");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");

    res.redirect(url.toString());
  }

  private async googleCallback(req: Request, res: Response): Promise<void> {
    try {
      const code = String(req.query.code ?? "");

      const tokenRes = await axios.post(
        "https://oauth2.googleapis.com/token",
        new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID ?? "",
          client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
          redirect_uri: process.env.GOOGLE_REDIRECT_URI ?? "",
          grant_type: "authorization_code",
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      const accessToken = tokenRes.data.access_token;

      const profileRes = await axios.get(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const payload: OAuthUserDTO = {
        provider: AuthProvider.GOOGLE,
        providerId: profileRes.data.sub,
        email: profileRes.data.email,
        username: profileRes.data.name,
        profileImage: profileRes.data.picture,
      };

      const result = await this.authService.oauthLogin(payload);

      const token = jwt.sign(
        { id: result.userData?.id, username: result.userData?.username, role: result.userData?.role },
        process.env.JWT_SECRET ?? "",
        { expiresIn: "6h" }
      );
      const redirectUrl = process.env.CLIENT_REDIRECT_URL;

      if (redirectUrl) {
        const url = new URL(redirectUrl);
        url.searchParams.set("token", token);
        res.redirect(url.toString());
        return;
      }
      res.json({ success: true, token });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Google OAuth error";

      this.logerService.log(message);
      res.status(500).json({ success: false });
    }
  }

  
// GITHUB OAUTH


private async githubStart(req: Request, res: Response): Promise<void> {
  const state = crypto.randomBytes(16).toString("hex");

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID ?? "");
  url.searchParams.set("redirect_uri", process.env.GITHUB_REDIRECT_URI ?? "");
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", state);

  res.redirect(url.toString());
}

private async githubCallback(req: Request, res: Response): Promise<void> {
  try {
    const code = String(req.query.code ?? "");

    const tokenRes = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      { headers: { Accept: "application/json" } }
    );

    const accessToken = tokenRes.data.access_token;

    const userRes = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const payload: OAuthUserDTO = {
      provider: AuthProvider.GITHUB,
      providerId: String(userRes.data.id),
      username: userRes.data.login,
      email: userRes.data.email ?? `${userRes.data.login}@github.com`,
      profileImage: userRes.data.avatar_url,
    };

    const result = await this.authService.oauthLogin(payload);

    const token = jwt.sign(
      {
        id: result.userData?.id,
        username: result.userData?.username,
        role: result.userData?.role,
      },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "6h" }
    );
    const redirectUrl = process.env.CLIENT_REDIRECT_URL;

    if (redirectUrl) {
      const url = new URL(redirectUrl);
      url.searchParams.set("token", token);
      res.redirect(url.toString());
      return;
    }
    res.json({ success: true, token });
  } catch (err) {
      const message =
        err instanceof Error ? err.message : "GitHub OAuth error";

      this.logerService.log(message);
      res.status(500).json({ success: false });
    }
}

  public getRouter(): Router {
    return this.router;
  }
}