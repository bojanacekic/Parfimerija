import { ReceiptDTO } from "./ReceiptDTO";

export interface CheckoutResponseDTO {
  success: boolean;
  message?: string;
  requestedPackages?: number;
  receivedPackages?: number;
  unpackedPerfumes?: number;
  receipt?: ReceiptDTO;
  warnings?: string[];
  unavailableItems?: Array<{
    parfemId: number;
    naziv: string;
    requested: number;
    available: number;
  }>;
  partialSale?: boolean;
}