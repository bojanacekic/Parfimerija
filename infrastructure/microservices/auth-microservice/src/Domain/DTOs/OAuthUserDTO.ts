import { AuthProvider } from "../enums/AuthProvider";

export interface OAuthUserDTO {
  provider: AuthProvider;
  providerId: string;
  email: string;
  username: string;
  profileImage?: string;
}