import { FiscalReceiptDTO } from "./FiscalReceiptDTO";

export interface CheckoutResponseDTO {
  success: boolean;
  message?: string;
  requestedPackages?: number;
  receivedPackages?: number;
  unpackedPerfumes?: number;
  receipt?: FiscalReceiptDTO;
  warnings?: string[];
  unavailableItems?: Array<{
    parfemId: number;
    naziv: string;
    requested: number;
    available: number;
  }>;
  partialSale?: boolean;
}