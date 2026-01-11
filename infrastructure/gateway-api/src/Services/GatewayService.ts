import axios, { AxiosInstance } from "axios";
import { IGatewayService } from "../Domain/services/IGatewayService";
import { LoginUserDTO } from "../Domain/DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../Domain/DTOs/RegistrationUserDTO";
import { AuthResponseType } from "../Domain/types/AuthResponse";
import { UserDTO } from "../Domain/DTOs/UserDTO";
import { CreateUserDTO } from "../Domain/DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../Domain/DTOs/UpdateUserDTO";

export class GatewayService implements IGatewayService {
  private readonly authClient: AxiosInstance;
  private readonly userClient: AxiosInstance;

  constructor() {
    const authBaseURL = process.env.AUTH_SERVICE_API;
    const userBaseURL = process.env.USER_SERVICE_API;
    const gatewaySecret = process.env.GATEWAY_SECRET;

    if (!authBaseURL || !userBaseURL) {
      throw new Error("AUTH_SERVICE_API or USER_SERVICE_API not defined in .env");
    }

    if (!gatewaySecret) {
      throw new Error("GATEWAY_SECRET not defined in .env");
    }

    // ✅ Auth microservice client with Gateway secret
    this.authClient = axios.create({
      baseURL: authBaseURL,
      headers: { 
        "Content-Type": "application/json",
        "x-gateway-secret": gatewaySecret
      },
      timeout: 10000,
    });

    // ✅ User microservice client with Gateway secret
    this.userClient = axios.create({
      baseURL: userBaseURL,
      headers: { 
        "Content-Type": "application/json",
        "x-gateway-secret": gatewaySecret
      },
      timeout: 10000,
    });

    console.log("✅ GatewayService initialized");
    console.log("   Auth Service:", authBaseURL);
    console.log("   User Service:", userBaseURL);
  }

  // ==========================================
  // AUTH MICROSERVICE
  // ==========================================

  async login(data: LoginUserDTO): Promise<AuthResponseType> {
    try {
      console.log("GatewayService: Sending login request to Auth service");
      const response = await this.authClient.post<AuthResponseType>("/auth/login", data);
      console.log("GatewayService: Login response - authenticated:", response.data.authenificated);
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Login error:", error.response?.data || error.message);
      
      // ✅ Return error response from Auth service if available
      if (error.response?.data) {
        return error.response.data;
      }
      
      // ✅ Return generic error if Auth service is down
      return { 
        authenificated: false,
        userData: undefined
      };
    }
  }

  async register(data: RegistrationUserDTO): Promise<AuthResponseType> {
    try {
      console.log("GatewayService: Sending registration request to Auth service");
      const response = await this.authClient.post<AuthResponseType>("/auth/register", data);
      console.log("GatewayService: Registration response - authenticated:", response.data.authenificated);
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Registration error:", error.response?.data || error.message);
      
      // ✅ Return error response from Auth service if available
      if (error.response?.data) {
        return error.response.data;
      }
      
      // ✅ Return generic error if Auth service is down
      return { 
        authenificated: false,
        userData: undefined
      };
    }
  }

  // ==========================================
  // OAUTH
  // ==========================================

  getGoogleOAuthStartUrl(): string {
    const url = `${process.env.AUTH_SERVICE_API}/auth/oauth/google`;
    console.log("GatewayService: Google OAuth start URL:", url);
    return url;
  }

  getGithubOAuthStartUrl(): string {
    const url = `${process.env.AUTH_SERVICE_API}/auth/oauth/github`;
    console.log("GatewayService: GitHub OAuth start URL:", url);
    return url;
  }

  // ==========================================
  // USER MICROSERVICE
  // ==========================================

  async getAllUsers(): Promise<UserDTO[]> {
    try {
      console.log("GatewayService: Fetching all users from User service");
      const response = await this.userClient.get<UserDTO[]>("/users");
      console.log("GatewayService: Found", response.data.length, "users");
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Get all users error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to fetch users");
    }
  }

  async getUserById(id: number): Promise<UserDTO> {
    try {
      console.log("GatewayService: Fetching user", id, "from User service");
      const response = await this.userClient.get<UserDTO>(`/users/${id}`);
      console.log("GatewayService: User found:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Get user by ID error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || `User with ID ${id} not found`);
    }
  }

  async createUser(data: CreateUserDTO, token?: string): Promise<UserDTO> {
    try {
      console.log("GatewayService: Creating new user");
      const response = await this.userClient.post<UserDTO>("/users", data, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("GatewayService: User created:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Create user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to create user");
    }
  }

  async updateUser(id: number, data: UpdateUserDTO, token?: string): Promise<UserDTO> {
    try {
      console.log("GatewayService: Updating user", id);
      const response = await this.userClient.put<UserDTO>(`/users/${id}`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("GatewayService: User updated:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("GatewayService: Update user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to update user");
    }
  }

  async deleteUser(id: number, token?: string): Promise<void> {
    try {
      console.log("GatewayService: Deleting user", id);
      await this.userClient.delete(`/users/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("GatewayService: User deleted successfully");
    } catch (error: any) {
      console.error("GatewayService: Delete user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to delete user");
    }
  }
}