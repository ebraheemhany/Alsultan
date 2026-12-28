"use client";

import { useSyncExternalStore } from "react";

import { CURRENCIES, type Currency } from "./currencies";

export { CURRENCIES, type Currency };
export type Rates = Record<Currency, number>;

const KEY = "alsultan-currency";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

let current: Currency | null = null;
let rates: Rates | null = null;
let loading = false;

/** الأسعار بتتطلب مرة واحدة، وبس لو العميل مختار عملة غير الجنيه */
async function loadRates() {
  if (rates || loading) return;
  loading = true;
  try {
    const response = await fetch("/api/exchange-rates");
    if (response.ok) {
      rates = ((await response.json()) as { rates: Rates }).rates;
      notify();
    }
  } catch {
    // من غير سعر صرف الأسعار بتفضل بالجنيه
  } finally {
    loading = false;
  }
}

export function readCurrency(): Currency {
  if (!current) {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      // التخزين مقفول في المتصفح
    }
    current = CURRENCIES.find((currency) => currency === saved) ?? "EGP";
    if (current !== "EGP") void loadRates();
  }
  return current;
}

export function setCurrency(currency: Currency) {
  current = currency;
  try {
    localStorage.setItem(KEY, currency);
  } catch {
    // الاختيار هيفضل لحد ما الصفحة تتقفل
  }
  if (currency !== "EGP") void loadRates();
  notify();
}

export const useCurrency = () => useSyncExternalStore(subscribe, readCurrency, (): Currency => "EGP");

/** بيحول مبلغ بالجنيه لنص بعملة العميل. لو سعر الصرف مش متاح بيرجعه بالجنيه */
export function useMoney() {
  const chosen = useCurrency();
  const loaded = useSyncExternalStore(
    subscribe,
    () => rates,
    () => null,
  );
  const currency = loaded ? chosen : "EGP";
  // العلامتين حوالين النص بيثبتوا الترتيب "59 USD" جوه الكلام العربي
  return (egp: number) =>
    `\u2066${Math.round(loaded ? egp * loaded[currency] : egp).toLocaleString("en-US")} ${currency}\u2069`;
}
