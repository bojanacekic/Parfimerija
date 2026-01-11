import { LoginUserDTO } from "../DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../DTOs/RegistrationUserDTO";
import { UserDTO } from "../DTOs/UserDTO";
import { AuthResponseType } from "../types/AuthResponse";
import { CreateUserDTO } from "../DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../DTOs/UpdateUserDTO";

export interface IGatewayService {
  // ==========================================
  // AUTH MICROSERVICE
  // ==========================================
  
  /**
   * Login user with username and password
   * @param data - Login credentials
   * @returns Authentication response with token if successful
   */
  login(data: LoginUserDTO): Promise<AuthResponseType>;

  /**
   * Register new user
   * @param data - Registration data
   * @returns Authentication response with token if successful
   */
  register(data: RegistrationUserDTO): Promise<AuthResponseType>;

  // ==========================================
  // OAUTH
  // ==========================================
  
  /**
   * Get Google OAuth authorization URL
   * @returns Full URL to redirect user to Google login
   */
  getGoogleOAuthStartUrl(): string;

  /**
   * Get GitHub OAuth authorization URL
   * @returns Full URL to redirect user to GitHub login
   */
  getGithubOAuthStartUrl(): string;

  // ✅ REMOVED - OAuth callbacks are handled directly in GatewayController
  // handleGoogleOAuthCallback(code: string): Promise<string>;
  // handleGithubOAuthCallback(code: string, state: string): Promise<string>;

  // ==========================================
  // USER MICROSERVICE
  // ==========================================
  
  /**
   * Get all users (Admin only)
   * @returns Array of all users
   */
  getAllUsers(): Promise<UserDTO[]>;

  /**
   * Get user by ID
   * @param id - User ID
   * @returns User data
   */
  getUserById(id: number): Promise<UserDTO>;

  /**
   * Create new user
   * @param data - User data
   * @param token - Optional JWT token for authorization
   * @returns Created user data
   */
  createUser(data: CreateUserDTO, token?: string): Promise<UserDTO>;

  /**
   * Update existing user
   * @param id - User ID
   * @param data - Updated user data
   * @param token - Optional JWT token for authorization
   * @returns Updated user data
   */
  updateUser(id: number, data: UpdateUserDTO, token?: string): Promise<UserDTO>;

  /**
   * Delete user by ID
   * @param id - User ID
   * @param token - Optional JWT token for authorization
   */
  deleteUser(id: number, token?: string): Promise<void>;
}