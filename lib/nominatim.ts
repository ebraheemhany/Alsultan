import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";

/**
 * خدمة العناوين من OpenStreetMap. بتتنادى من السيرفر بس: شروطها إن الموقع يعرّف نفسه
 * ويحفظ النتايج. الحد الأقصى طلب في الثانية للموقع كله.
 */
export async function nominatim<T>(path: "search" | "reverse", locale: string | null, params: Record<string, string>) {
  const query = new URLSearchParams({
    ...params,
    format: "json",
    "accept-language": hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/${path}?${query}`, {
    headers: { "User-Agent": "LimousineBookingSite/1.0" },
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Nominatim ${path}: ${response.status}`);
  return (await response.json()) as T;
}

/** "شارع، حي، مدينة، محافظة" من غير الرقم البريدي ومصر، لأن كل الأماكن جواها */
export function shortAddress(displayName: string, locale: string | null) {
  const parts = displayName.split(", ").filter((part) => !/^\d{5,}$/.test(part));
  return (parts.length > 1 ? parts.slice(0, -1) : parts).join(locale === "ar" ? "، " : ", ");
}
