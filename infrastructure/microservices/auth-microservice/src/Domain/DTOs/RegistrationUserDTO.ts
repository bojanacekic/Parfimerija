import { UserRole } from "../enums/UserRole";

export interface RegistrationUserDTO {
    username: string;
    role: UserRole;
    email: string;
    password?: string;
    profileImage?: string;
}