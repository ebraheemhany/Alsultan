import type { Locale } from "@/i18n/routing";

/** name بلغة أصحابها. code اللي بيظهر في الهيدر. badge في شباك اللغة */
export const languages = [
  { value: "ar", name: "العربية", code: "AR", badge: "ع" },
  { value: "en", name: "English", code: "EN", badge: "En" },
  { value: "ru", name: "Русский", code: "RU", badge: "Ру" },
  { value: "de", name: "Deutsch", code: "DE", badge: "De" },
  { value: "es", name: "Español", code: "ES", badge: "Es" },
  { value: "uk", name: "Українська", code: "UA", badge: "Ук" },
  { value: "pl", name: "Polski", code: "PL", badge: "Pl" },
] as const satisfies { value: Locale; name: string; code: string; badge: string }[];

export const languageOf = (locale: Locale) => languages.find(({ value }) => value === locale) ?? languages[0];
