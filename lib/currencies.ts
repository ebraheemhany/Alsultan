export const CURRENCIES = ["EGP", "USD", "SAR", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];
