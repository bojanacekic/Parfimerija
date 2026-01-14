import { FiscalReceiptDTO } from "../DTOs/FiscalReceiptDTO";
import { CreateReceiptRequestDTO } from "../DTOs/CreateReceiptRequestDTO";
import { AnalyticsClientResponse } from "../DTOs/AnalyticsClientResponseDTO";

export interface IAnalyticsClient {
  createFiscalReceipt(receiptData: CreateReceiptRequestDTO): Promise<AnalyticsClientResponse<FiscalReceiptDTO>>;
  getAllReceipts(): Promise<AnalyticsClientResponse<FiscalReceiptDTO[]>>;
  getReceiptById(id: number): Promise<AnalyticsClientResponse<FiscalReceiptDTO>>;
  getSalesAnalytics<T = object>(params?: {
    period?: "daily" | "weekly" | "monthly" | "yearly";
    startDate?: string;
    endDate?: string;
  }): Promise<AnalyticsClientResponse<T>>;
}