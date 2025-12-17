import axios, { AxiosInstance } from "axios";
import { IGatewayService } from "../Domain/services/IGatewayService";
import { LoginUserDTO } from "../Domain/DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../Domain/DTOs/RegistrationUserDTO";
import { AuthResponseType } from "../Domain/types/AuthResponse";
import { UserDTO } from "../Domain/DTOs/UserDTO";

// ✅ dodaj ova 2 DTO-a (napravi ih u gateway-api Domain/DTOs)
import { CreateUserDTO } from "../Domain/DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../Domain/DTOs/UpdateUserDTO";

export class GatewayService implements IGatewayService {
  private readonly authClient: AxiosInstance;
  private readonly userClient: AxiosInstance;

  constructor() {
    const authBaseURL = process.env.AUTH_SERVICE_API;
    const userBaseURL = process.env.USER_SERVICE_API;

    if (!authBaseURL || !userBaseURL) {
      throw new Error("AUTH_SERVICE_API or USER_SERVICE_API not defined");
    }

    this.authClient = axios.create({
      baseURL: authBaseURL,
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });

    this.userClient = axios.create({
      baseURL: userBaseURL,
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });
  }

  // --------------------
  // AUTH (Auth microservice)
  // --------------------
  async login(data: LoginUserDTO): Promise<AuthResponseType> {
    try {
      const response = await this.authClient.post<AuthResponseType>("/auth/login", data);
      return response.data;
    } catch {
      return { authenificated: false };
    }
  }

  async register(data: RegistrationUserDTO): Promise<AuthResponseType> {
    try {
      const response = await this.authClient.post<AuthResponseType>("/auth/register", data);
      return response.data;
    } catch {
      return { authenificated: false };
    }
  }

  // --------------------
  // OAUTH
  // --------------------
  getGoogleOAuthStartUrl(): string {
    return `${process.env.AUTH_SERVICE_API}/auth/oauth/google`;
  }

  getGithubOAuthStartUrl(): string {
    return `${process.env.AUTH_SERVICE_API}/auth/oauth/github`;
  }

  async handleGoogleOAuthCallback(code: string): Promise<string> {
    const response = await this.authClient.get(
      `/auth/oauth/google/callback?code=${encodeURIComponent(code)}`
    );
    return response.data.redirectUrl ?? response.data;
  }

  async handleGithubOAuthCallback(code: string, state: string): Promise<string> {
    const response = await this.authClient.get(
      `/auth/oauth/github/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`
    );
    return response.data.redirectUrl ?? response.data;
  }

  // --------------------
  // USERS (User microservice)
  // --------------------
  async getAllUsers(): Promise<UserDTO[]> {
    const response = await this.userClient.get<UserDTO[]>("/users");
    return response.data;
  }

  async getUserById(id: number): Promise<UserDTO> {
    const response = await this.userClient.get<UserDTO>(`/users/${id}`);
    return response.data;
  }

  // ✅ CREATE
  async createUser(data: CreateUserDTO, token?: string): Promise<UserDTO> {
    const response = await this.userClient.post<UserDTO>("/users", data, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  }

  // ✅ UPDATE
  async updateUser(id: number, data: UpdateUserDTO, token?: string): Promise<UserDTO> {
    const response = await this.userClient.put<UserDTO>(`/users/${id}`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  }

  // ✅ DELETE
  async deleteUser(id: number, token?: string): Promise<void> {
    await this.userClient.delete(`/users/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  }
}
