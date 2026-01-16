import { ReceiptDTO } from "./ReceiptDTO";

export interface CheckoutResponseDTO {
  receipt?: ReceiptDTO;
  success?: boolean;
  message?: string;
}