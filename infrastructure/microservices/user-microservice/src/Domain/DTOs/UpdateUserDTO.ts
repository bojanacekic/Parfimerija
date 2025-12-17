import { UserRole } from "../enums/UserRole";

export interface UpdateUserDTO {
  email?: string;
  password?: string;

  firstName?: string;
  lastName?: string;

  profileImage?: string;

  role?: UserRole;
}