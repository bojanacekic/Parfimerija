import { RegistrationUserDTO } from "../../Domain/DTOs/RegistrationUserDTO";
import { UserRole } from "../../Domain/enums/UserRole";

export function validateRegistrationData(data: RegistrationUserDTO): { success: boolean; message?: string } {
  if (!data.username?.trim()) {
    return { success: false, message: "Username is required" };
  }
  if (data.username.trim().length < 3) {
    return { success: false, message: "Username must be at least 3 characters long" };
  }
  if (!data.password) {
    return { success: false, message: "Password is required" };
  }
  if (data.password.length < 6) {
    return { success: false, message: "Password must be at least 6 characters long" };
  }
  if (!data.email || !data.email.includes("@")) {
    return { success: false, message: "Invalid email address" };
  }
  if (data.firstName && data.firstName.length < 2) {
  return { success: false, message: "First name must be at least 2 characters long" };
}

if (data.lastName && data.lastName.length < 2) {
  return { success: false, message: "Last name must be at least 2 characters long" };
}
  if (!Object.values(UserRole).includes(data.role)) {
    return { success: false, message: "Invalid role" };
  }
  return { success: true };
}