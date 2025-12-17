import { LoginUserDTO } from "../DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../DTOs/RegistrationUserDTO";
import { UserDTO } from "../DTOs/UserDTO";
import { AuthResponseType } from "../types/AuthResponse";


import { CreateUserDTO } from "../DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../DTOs/UpdateUserDTO";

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

  
  createUser(data: CreateUserDTO, token?: string): Promise<UserDTO>;
  updateUser(id: number, data: UpdateUserDTO, token?: string): Promise<UserDTO>;
  deleteUser(id: number, token?: string): Promise<void>;
}