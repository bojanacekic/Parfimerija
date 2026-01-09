import { CheckoutRequestDTO } from "../DTOs/CheckoutRequestDTO";

export interface ISalesService {
  checkout(dto: CheckoutRequestDTO, userRole: string): Promise<{
    success: boolean;
    message?: string;
    requestedPackages?: number;
    receivedPackages?: number;
    receipt?: any;
  }>;
}