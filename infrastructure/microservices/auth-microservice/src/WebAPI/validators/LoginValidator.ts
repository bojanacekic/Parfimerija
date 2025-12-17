import { LoginUserDTO } from "../../Domain/DTOs/LoginUserDTO";

export function validateLoginData(data: LoginUserDTO): { success: boolean; message?: string } {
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
  return { success: true };
}
