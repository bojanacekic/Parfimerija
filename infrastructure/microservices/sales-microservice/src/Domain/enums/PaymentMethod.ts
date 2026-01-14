
export const PAYMENT_METHODS = ["GOTOVINA", "UPLATA", "KARTICA"] as const;

export type PaymentMethod = typeof PAYMENT_METHODS[number];