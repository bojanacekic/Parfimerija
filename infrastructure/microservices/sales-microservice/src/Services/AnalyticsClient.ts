import { CheckoutItemDTO, SaleType, PaymentMethod } from "../Domain/DTOs/CheckoutRequestDTO";

export interface FiscalReceiptDTO {
  id?: number;
  brojRacuna: string;
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
  items: Array<{
    perfumeId: number;
    perfumeName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  ukupnoStavki: number;
  ukupnaKolicina: number;
  iznosZaNaplatu: number;
  createdAt: string;
}

export interface AnalyticsReceiptItemDTO {
  perfumeId: number;
  perfumeName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CreateReceiptRequestDTO {
  brojRacuna: string;
  tipProdaje: SaleType;
  nacinPlacanja: PaymentMethod;
  items: AnalyticsReceiptItemDTO[];
  prodavac?: string;
}

export interface AnalyticsClientResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class AnalyticsClient {
  constructor(private readonly baseUrl: string) {}

  private async parseErrorMessage(res: Response, fallback: string): Promise<string> {
    try {
      const errorData = (await res.json()) as { message?: string };

      if (typeof errorData?.message === "string") {
        return errorData.message;
      }
    } catch {
      // ignore
    }

    return fallback;
  }

  async createFiscalReceipt(
    receiptData: CreateReceiptRequestDTO
  ): Promise<AnalyticsClientResponse<FiscalReceiptDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(receiptData),
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Analytics service error: ${res.status}`
        );
        return { success: false, message: msg };
      }

      const receipt = (await res.json()) as FiscalReceiptDTO;
      return { success: true, data: receipt };
    } catch (error) {
      console.error("[AnalyticsClient] Error creating receipt:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri kreiranju fiskalnog računa",
      };
    }
  }

  async getAllReceipts(): Promise<AnalyticsClientResponse<FiscalReceiptDTO[]>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Failed to fetch receipts: ${res.status}`
        );
        return { success: false, message: msg };
      }

      const receipts = (await res.json()) as FiscalReceiptDTO[];
      return { success: true, data: receipts };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching receipts:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri učitavanju fiskalnih računa",
      };
    }
  }

  async getReceiptById(
    id: number
  ): Promise<AnalyticsClientResponse<FiscalReceiptDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Receipt not found: ${id}`
        );
        return { success: false, message: msg };
      }

      const receipt = (await res.json()) as FiscalReceiptDTO;
      return { success: true, data: receipt };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching receipt:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri učitavanju fiskalnog računa",
      };
    }
  }

  async getSalesAnalytics<T = object>(params?: {
    period?: "daily" | "weekly" | "monthly" | "yearly";
    startDate?: string;
    endDate?: string;
  }): Promise<AnalyticsClientResponse<T>> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.period) queryParams.append("period", params.period);
      if (params?.startDate) queryParams.append("startDate", params.startDate);
      if (params?.endDate) queryParams.append("endDate", params.endDate);

      const qs = queryParams.toString();
      const url = `${this.baseUrl}/analytics/sales${qs ? `?${qs}` : ""}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const msg = await this.parseErrorMessage(
          res,
          `Failed to fetch analytics: ${res.status}`
        );
        return { success: false, message: msg };
      }

      const analytics = (await res.json()) as T;
      return { success: true, data: analytics };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching analytics:", error);

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Greška pri učitavanju prodajne analitike",
      };
    }
  }
}