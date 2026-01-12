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

// 👇 NOVI TIP ZA SLANJE ANALYTICS MIKROSERVISU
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
  items: AnalyticsReceiptItemDTO[];  // 👈 KORISTI NOVI TIP
  prodavac?: string;
}

export interface AnalyticsClientResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class AnalyticsClient {
  constructor(private readonly baseUrl: string) {}

  async createFiscalReceipt(
    receiptData: CreateReceiptRequestDTO
  ): Promise<AnalyticsClientResponse<FiscalReceiptDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(receiptData)
      });

      if (!res.ok) {
        let errorMessage = `Analytics service error: ${res.status}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const receipt = await res.json() as FiscalReceiptDTO;

      return {
        success: true,
        data: receipt
      };
    } catch (error) {
      console.error("[AnalyticsClient] Error creating receipt:", error);
      return {
        success: false,
        message: error instanceof Error 
          ? error.message 
          : "Unknown error creating fiscal receipt"
      };
    }
  }

  async getAllReceipts(): Promise<AnalyticsClientResponse<FiscalReceiptDTO[]>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        let errorMessage = `Failed to fetch receipts: ${res.status}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const receipts = await res.json() as FiscalReceiptDTO[];

      return {
        success: true,
        data: receipts
      };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching receipts:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }

  async getReceiptById(id: number): Promise<AnalyticsClientResponse<FiscalReceiptDTO>> {
    try {
      const res = await fetch(`${this.baseUrl}/analytics/receipts/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        let errorMessage = `Receipt not found: ${id}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const receipt = await res.json() as FiscalReceiptDTO;

      return {
        success: true,
        data: receipt
      };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching receipt:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }

  async getSalesAnalytics(params?: {
    period?: "daily" | "weekly" | "monthly" | "yearly";
    startDate?: string;
    endDate?: string;
  }): Promise<AnalyticsClientResponse<any>> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.period) queryParams.append("period", params.period);
      if (params?.startDate) queryParams.append("startDate", params.startDate);
      if (params?.endDate) queryParams.append("endDate", params.endDate);

      const url = `${this.baseUrl}/analytics/sales?${queryParams.toString()}`;
      
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        let errorMessage = `Failed to fetch analytics: ${res.status}`;
        try {
          const errorData = await res.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            errorMessage = (errorData as any).message;
          }
        } catch {
          // Ignore parse errors
        }
        return {
          success: false,
          message: errorMessage
        };
      }

      const analytics = await res.json();

      return {
        success: true,
        data: analytics
      };
    } catch (error) {
      console.error("[AnalyticsClient] Error fetching analytics:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
}
