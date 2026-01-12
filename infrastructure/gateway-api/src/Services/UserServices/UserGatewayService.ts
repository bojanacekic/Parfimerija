import axios, { AxiosInstance } from "axios";
import { IUserGatewayService } from "../../Domain/services/IUserGatewayService";
import { UserDTO } from "../../Domain/DTOs/AuthDTOs/UserDTO";
import { CreateUserDTO } from "../../Domain/DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../../Domain/DTOs/UpdateUserDTO";

export class UserGatewayService implements IUserGatewayService {
  private readonly userClient: AxiosInstance;

  constructor() {
    const userBaseURL = process.env.USER_SERVICE_API;
    const gatewaySecret = process.env.GATEWAY_SECRET;

    if (!userBaseURL) {
      throw new Error("USER_SERVICE_API not defined in .env");
    }

    if (!gatewaySecret) {
      throw new Error("GATEWAY_SECRET not defined in .env");
    }

    this.userClient = axios.create({
      baseURL: userBaseURL,
      headers: { 
        "Content-Type": "application/json",
        "x-gateway-secret": gatewaySecret
      },
      timeout: 10000,
    });

    console.log("✅ UserGatewayService initialized");
    console.log("   User Service:", userBaseURL);
  }

  async getAllUsers(): Promise<UserDTO[]> {
    try {
      console.log("UserGatewayService: Fetching all users from User service");
      const response = await this.userClient.get<UserDTO[]>("/users");
      console.log("UserGatewayService: Found", response.data.length, "users");
      return response.data;
    } catch (error: any) {
      console.error("UserGatewayService: Get all users error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to fetch users");
    }
  }

  async getUserById(id: number): Promise<UserDTO> { // ✅ ISPRAVLJENO - UserDTO, ne UserDTO[]
    try {
      console.log("UserGatewayService: Fetching user", id, "from User service");
      const response = await this.userClient.get<UserDTO>(`/users/${id}`);
      console.log("UserGatewayService: User found:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("UserGatewayService: Get user by ID error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || `User with ID ${id} not found`);
    }
  }

  async createUser(data: CreateUserDTO, token?: string): Promise<UserDTO> {
    try {
      console.log("UserGatewayService: Creating new user");
      const response = await this.userClient.post<UserDTO>("/users", data, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("UserGatewayService: User created:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("UserGatewayService: Create user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to create user");
    }
  }

  async updateUser(id: number, data: UpdateUserDTO, token?: string): Promise<UserDTO> {
    try {
      console.log("UserGatewayService: Updating user", id);
      const response = await this.userClient.put<UserDTO>(`/users/${id}`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("UserGatewayService: User updated:", response.data.username);
      return response.data;
    } catch (error: any) {
      console.error("UserGatewayService: Update user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to update user");
    }
  }

  async deleteUser(id: number, token?: string): Promise<void> {
    try {
      console.log("UserGatewayService: Deleting user", id);
      await this.userClient.delete(`/users/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      console.log("UserGatewayService: User deleted successfully");
    } catch (error: any) {
      console.error("UserGatewayService: Delete user error:", error.response?.data || error.message);
      throw new Error(error.response?.data?.message || "Failed to delete user");
    }
  }
}