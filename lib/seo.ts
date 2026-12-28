import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export interface LocaleParams<T = unknown> {
  params: Promise<{ locale: string } & T>;
}

/** رابط الصفحة بلغة معينة. path زي "/fleet"، والرئيسية "" */
export function pageUrl(locale: string, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${SITE_URL}${prefix}${path}`;
}

export function languageUrls(path: string) {
  return {
    ...Object.fromEntries(
      routing.locales.map((locale) => [locale, pageUrl(locale, path)]),
    ),
    "x-default": pageUrl(routing.defaultLocale, path),
  };
}

interface PageMetadata {
  locale: string;
  path: string;
  title: string;
  description: string;
  /** العنوان زي ما هو من غير اسم الشركة */
  absoluteTitle?: boolean;
}

export async function buildMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle = false,
}: PageMetadata): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Common" });
  // الشرطة المخفية بتقسم الكلمات الألماني الطويلة جوه الصفحة بس
  const fullTitle = (absoluteTitle ? title : `${title} | ${t("brand")}`).replaceAll("\u00AD", "");
  const url = pageUrl(locale, path);
  const image = `/image/og-${locale === "ar" ? "ar" : "en"}.jpg`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: {
      type: "website",
      siteName: t("brand"),
      title: fullTitle,
      description,
      url,
      locale: openGraphLocales[asLocale(locale)],
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export const asLocale = (locale: string): Locale =>
  hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;

const openGraphLocales: Record<Locale, string> = {
  ar: "ar_EG",
  en: "en_US",
  ru: "ru_RU",
  de: "de_DE",
  es: "es_ES",
  uk: "uk_UA",
  pl: "pl_PL",
};
