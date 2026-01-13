export interface ReceiptDTO {
  brojRacuna: string;
  iznosZaNaplatu: number;
}

export interface CheckoutResponseDTO {
  receipt?: ReceiptDTO;
  success?: boolean;
  message?: string;
}