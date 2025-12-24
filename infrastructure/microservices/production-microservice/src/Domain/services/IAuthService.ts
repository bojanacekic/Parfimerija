import { LoginUserDTO } from "../DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../DTOs/RegistrationUserDTO";
import { AuthResponseType } from "../types/AuthResponse";
import { OAuthUserDTO } from "../DTOs/OAuthUserDTO";

export interface IAuthService {
  login(data: LoginUserDTO): Promise<AuthResponseType>;
  register(data: RegistrationUserDTO): Promise<AuthResponseType>;
  oauthLogin(data:OAuthUserDTO): Promise<AuthResponseType>;
}
