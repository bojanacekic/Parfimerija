export const SALE_TYPES = ["MALOPRODAJA", "VELEPRODAJA"] as const;

export type SaleType = typeof SALE_TYPES[number];