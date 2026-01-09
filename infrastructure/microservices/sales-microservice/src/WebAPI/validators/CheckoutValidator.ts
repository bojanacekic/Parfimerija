import { CheckoutRequestDTO } from "../../Domain/DTOs/CheckoutRequestDTO";

export function validateCheckout(body: any): { success: boolean; message?: string } {
  const dto = body as CheckoutRequestDTO;

  if (dto?.brojAmbalaza === undefined) {
    return { success: false, message: "brojAmbalaza is required" };
  }

  if (typeof dto.brojAmbalaza !== "number" || dto.brojAmbalaza <= 0) {
    return { success: false, message: "brojAmbalaza must be a positive number" };
  }

  return { success: true };
}
