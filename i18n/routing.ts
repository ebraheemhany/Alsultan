import { defineRouting } from "next-intl/routing";

/**
 * العربي من غير بادئة (/fleet) زي روابط الموقع القديم، وباقي اللغات ببادئة زي /en/fleet.
 * اللغة بتتحدد من الرابط بس، عشان كل رابط يفتح نفس الصفحة لكل الناس.
 */
export const routing = defineRouting({
  locales: ["ar", "en", "ru", "de", "es", "uk", "pl"],
  defaultLocale: "ar",
  localePrefix: "as-needed",
  localeDetection: false,
  // وسوم hreflang بتتكتب من lib/seo.ts
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
