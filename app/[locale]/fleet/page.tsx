import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchBar } from "@/components/booking/SearchBar";
import { FleetBrowser } from "@/components/fleet/FleetBrowser";
import { Cta } from "@/components/sections/Cta";
import { PageHero } from "@/components/sections/PageHero";
import { getFleet } from "@/lib/data/fleet";
import { getServices } from "@/lib/data/services";
import { buildMetadata, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Fleet" });
  return buildMetadata({
    locale,
    path: "/fleet",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function FleetPage({ params }: LocaleParams) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("Fleet");
  const vehicles = await getFleet();
  const services = await getServices();
  return (
    <>
      <PageHero
        eyebrow={t("eyebrow", { cars: t("carsCount", { count: vehicles.length }) })}
        title={t("title")}
        lead={t("lead")}
        image="limousine"
      >
        <SearchBar vehicles={vehicles} />
      </PageHero>
      <FleetBrowser
        vehicles={vehicles}
        recommendations={services
          .filter((service) => service.vehicles.length > 0)
          .map(({ slug, shortName, icon, vehicles }) => ({ slug, name: shortName, icon, vehicles }))}
      />
      <Cta />
    </>
  );
}
