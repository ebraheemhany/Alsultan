import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getFleet } from "@/lib/data/fleet";
import { getServices } from "@/lib/data/services";
import { languageUrls, pageUrl } from "@/lib/seo";

const pages = [
  "",
  "/fleet",
  "/booking",
  "/about-us",
  "/contact-us",
  "/privacy-policy",
  "/terms-conditions",
  "/credits",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fleet = await getFleet();
  const services = await getServices();
  return [...pages, ...services.map(({ slug }) => `/${slug}`), ...fleet.map(({ slug }) => `/fleet/${slug}`)].flatMap(
    (path) =>
      routing.locales.map((locale) => ({
        url: pageUrl(locale, path),
        alternates: { languages: languageUrls(path) },
      })),
  );
}
