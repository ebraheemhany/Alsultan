import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Check } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { VehicleCard } from "@/components/fleet/VehicleCard";
import { VehiclePrice } from "@/components/fleet/VehiclePrice";
import { VehicleImage } from "@/components/fleet/VehicleImage";
import { Cta } from "@/components/sections/Cta";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Link } from "@/i18n/navigation";
import { getFleet, getVehicle } from "@/lib/data/fleet";
import { asLocale, buildMetadata, type LocaleParams } from "@/lib/seo";
import { getSite } from "@/lib/data/site";
import { whatsappLink } from "@/lib/site";

type Props = LocaleParams<{ slug: string }>;

export async function generateStaticParams() {
  return (await getFleet()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) return {};
  return buildMetadata({
    locale,
    path: `/fleet/${slug}`,
    title: vehicle.name[asLocale(locale)],
    description: vehicle.description[asLocale(locale)],
  });
}

export default async function VehiclePage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  setRequestLocale(rawLocale);
  const locale = asLocale(rawLocale);
  const vehicle = await getVehicle(slug);
  if (!vehicle) notFound();

  const t = await getTranslations("Fleet");
  const tCommon = await getTranslations("Common");
  const { whatsapp } = await getSite();
  const name = vehicle.name[locale];
  const similar = (await getFleet())
    .filter((item) => item.group === vehicle.group && item.slug !== slug)
    .slice(0, 4);
  // المعلومة اللي العميل لسه ما أكدهاش مابتظهرش
  const specs = [
    [t("seats"), vehicle.seats],
    [t("luggage"), vehicle.luggage],
    [t("year"), vehicle.year],
    [t("driver"), t("driverIncluded")],
    [t("category"), vehicle.category[locale]],
    [t("cancellation"), t("cancellationText")],
  ].filter(([, value]) => value !== null);

  return (
    <>
      <div className="container-page py-8 md:py-12">
        <Link
          href="/fleet"
          className="mb-4 inline-flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("back")}
        </Link>
        <h1 className="text-2xl md:text-3xl">{name}</h1>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">{vehicle.category[locale]}</p>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="order-2 h-fit space-y-5 rounded-2xl border border-border bg-card p-5 lg:order-1">
            <div>
              <p className="text-sm text-muted-foreground">{t("price")}</p>
              <p className="mt-1 text-2xl font-bold">
                <VehiclePrice priceFrom={vehicle.priceFrom} />
              </p>
            </div>
            <div className="border-t border-border pt-5">
              <h2 className="mb-3 font-sans text-xs font-normal text-muted-foreground">{t("specs")}</h2>
              <dl className="space-y-2">
                {specs.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2.5 text-sm"
                  >
                    <dt className="shrink-0 text-muted-foreground">{label}</dt>
                    <dd className="text-end font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex gap-2 border-t border-border pt-5">
              <a
                href={whatsappLink(whatsapp, t("whatsappCar", { car: name }))}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tCommon("whatsapp")}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success/10 text-success transition-colors hover:bg-success/20"
              >
                <FaWhatsapp className="h-5 w-5" />
              </a>
              <Link
                href={{ pathname: "/booking", query: { car: slug } }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground transition-colors hover:bg-primary/85"
              >
                <Check className="h-4 w-4" />
                {t("book")}
              </Link>
            </div>
          </div>

          <div className="order-1 space-y-4 lg:order-2">
            <div className="relative h-64 overflow-hidden rounded-2xl border border-border md:h-96">
              <VehicleImage vehicle={vehicle} alt={name} sizes="(max-width: 1024px) 100vw, 850px" preload />
            </div>
            <p className="text-sm text-muted-foreground">{t("photoNote")}</p>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-3 font-sans text-xs font-bold text-muted-foreground">{t("note")}</h2>
              <p className="leading-relaxed text-muted-foreground">{vehicle.description[locale]}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="container-page py-16 md:py-24">
        <SectionHeader title={t("similar")} />
        <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {similar.map((item) => (
            <VehicleCard key={item.slug} vehicle={item} />
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
