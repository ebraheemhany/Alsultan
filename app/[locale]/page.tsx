import { getTranslations, setRequestLocale } from "next-intl/server";
import { FleetShowroom } from "@/components/fleet/FleetShowroom";
import { Cta } from "@/components/sections/Cta";
import { Destinations } from "@/components/sections/Destinations";
import { Faq } from "@/components/sections/Faq";
import { HomeHero } from "@/components/sections/HomeHero";
import { PhotoBand } from "@/components/sections/PhotoBand";
import { ServiceTiles } from "@/components/sections/ServiceTiles";
import { getDestinations } from "@/lib/data/destinations";
import { getFleet } from "@/lib/data/fleet";
import { getServices } from "@/lib/data/services";
import { buildMetadata, pageUrl, type LocaleParams } from "@/lib/seo";
import { getSite } from "@/lib/data/site";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  return buildMetadata({
    locale,
    path: "",
    title: t("metaTitle"),
    description: t("metaDescription"),
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: LocaleParams) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const tCommon = await getTranslations("Common");
  const site = await getSite();
  const vehicles = await getFleet();
  const services = await getServices();
  // أول سؤالين من كل خدمة، من غير تكرار سؤال الإلغاء
  const questions = services.flatMap(({ faq, image }) =>
    faq.slice(0, 2).map((item) => ({ ...item, image })),
  );

  const business = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: tCommon("brand"),
    url: pageUrl(locale, ""),
    telephone: site.phone.replace(/[^\d+]/g, ""),
    address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
    openingHours: "Mo-Su 00:00-23:59",
    sameAs: Object.values(site.social).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }}
      />

      <HomeHero vehicles={vehicles} />
      <ServiceTiles services={services} />
      <Destinations destinations={await getDestinations()} />
      {vehicles.length > 0 && <FleetShowroom vehicles={vehicles} />}
      <PhotoBand />
      <Faq title={t("faqTitle")} items={questions} />
      <Cta />
    </>
  );
}
