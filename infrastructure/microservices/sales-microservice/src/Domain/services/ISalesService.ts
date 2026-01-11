
import { CheckoutRequestDTO } from "../DTOs/CheckoutRequestDTO";
import { FiscalReceiptDTO } from "../../Services/AnalyticsClient";

export interface ISalesService {
  checkout(dto: CheckoutRequestDTO, userRole: string): Promise<{
    success: boolean;
    message?: string;
    requestedPackages?: number;
    receivedPackages?: number;
    unpackedPerfumes?: number;
    receipt?: FiscalReceiptDTO;
  }>;

  getAllReceipts(): Promise<FiscalReceiptDTO[]>;
  getReceiptById(id: number): Promise<FiscalReceiptDTO | null>;
}