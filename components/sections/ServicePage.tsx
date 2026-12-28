import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchBar } from "@/components/booking/SearchBar";
import { VehicleCard } from "@/components/fleet/VehicleCard";
import { getFleet } from "@/lib/data/fleet";
import { getService } from "@/lib/data/services";
import { asLocale, buildMetadata } from "@/lib/seo";
import { Cta } from "./Cta";
import { Faq } from "./Faq";
import { Journey } from "./Journey";
import { PageHero } from "./PageHero";
import { SectionHeader } from "./SectionHeader";

export async function serviceMetadata(slug: string, locale: string): Promise<Metadata> {
  const service = await getService(slug);
  if (!service) return {};
  return buildMetadata({
    locale,
    path: `/${slug}`,
    title: service.name[asLocale(locale)],
    description: service.metaDescription[asLocale(locale)],
  });
}

/** نفس التصميم لكل صفحات الخدمات، والمحتوى من الداشبورد */
export async function ServicePage({ slug, locale: rawLocale }: { slug: string; locale: string }) {
  setRequestLocale(rawLocale);
  const locale = asLocale(rawLocale);
  const service = await getService(slug);
  if (!service) notFound();
  const t = await getTranslations("Service");
  const withPlane = service.icon === "plane";
  const fleet = await getFleet();
  // بنفس الترتيب المكتوب في الخدمة
  const vehicles = service.vehicles.flatMap(
    (vehicleSlug) => fleet.find((vehicle) => vehicle.slug === vehicleSlug) ?? [],
  );

  return (
    <>
      <PageHero
        eyebrow={service.name[locale]}
        title={service.title[locale]}
        lead={service.lead[locale]}
        image={service.heroImage}
      >
        <SearchBar vehicles={fleet} tripType={service.tripType} />
      </PageHero>

      {vehicles.length > 0 && <section className="container-page py-20 md:py-28">
        <SectionHeader title={t("cars")} />
        <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.slug} vehicle={vehicle} />
          ))}
        </div>
      </section>}

      {service.features.length > 0 && (
        <Journey
          title={service.featuresTitle[locale]}
          features={service.features}
          car={vehicles[0]?.slug ?? "mercedes-maybach"}
          withPlane={withPlane}
        />
      )}

      {service.faq.length > 0 && <Faq title={t("faq")} items={service.faq.map((item) => ({ ...item, image: service.image }))} />}
      {/* عربية غير اللي ظهرت في المميزات */}
      <Cta tripType={service.tripType} car={vehicles[0]?.slug === "mercedes-e200" ? "mercedes-maybach" : undefined} />
    </>
  );
}
