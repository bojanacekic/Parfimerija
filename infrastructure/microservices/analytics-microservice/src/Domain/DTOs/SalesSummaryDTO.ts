export class SalesSummaryDTO {
  period!: string; // week|month|year|total
  totalReceipts!: number;
  totalQuantity!: number;
  totalRevenue!: number;
}
