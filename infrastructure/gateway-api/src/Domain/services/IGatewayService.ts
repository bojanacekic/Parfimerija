import { LoginUserDTO } from "../DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../DTOs/RegistrationUserDTO";
import { UserDTO } from "../DTOs/UserDTO";
import { AuthResponseType } from "../types/AuthResponse";

export interface IGatewayService {
  // --------------------
  // AUTH
  // --------------------
  login(data: LoginUserDTO): Promise<AuthResponseType>;
  register(data: RegistrationUserDTO): Promise<AuthResponseType>;

  // OAuth
  getGoogleOAuthStartUrl(): string;
  getGithubOAuthStartUrl(): string;

  handleGoogleOAuthCallback(code: string): Promise<string>;
  handleGithubOAuthCallback(code: string, state: string): Promise<string>;

  // --------------------
  // USERS
  // --------------------
  getAllUsers(): Promise<UserDTO[]>;
  getUserById(id: number): Promise<UserDTO>;
}