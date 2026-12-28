import { useLocale, useTranslations } from "next-intl";
import { Briefcase, CalendarCheck, User, Users } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { Link } from "@/i18n/navigation";
import type { Vehicle } from "@/lib/data/fleet";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";
import { VehicleCutout } from "./VehicleImage";
import { VehiclePrice } from "./VehiclePrice";

/** المواصفات المؤكدة بس. الركاب والشنط بيظهروا أول ما أرقامهم تتأكد */
export function useVehicleSpecs(vehicle: Vehicle) {
  const t = useTranslations("Fleet");
  return [
    { icon: Users, label: vehicle.seats && t("seatsCount", { count: vehicle.seats }) },
    { icon: Briefcase, label: vehicle.luggage && t("luggageCount", { count: vehicle.luggage }) },
    { icon: User, label: t("privateDriver") },
    { icon: CalendarCheck, label: !vehicle.seats && t("freeCancellation") },
  ].flatMap(({ icon, label }) => (label ? [{ icon, label }] : []));
}

export function VehicleCard({ vehicle, layout = "grid" }: { vehicle: Vehicle; layout?: "grid" | "list" }) {
  const t = useTranslations("Fleet");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const { whatsappUrl } = useSite();
  const specs = useVehicleSpecs(vehicle);
  const name = vehicle.name[locale];
  const isList = layout === "list";

  return (
    <article className={`group flex flex-col ${isList ? "sm:grid sm:grid-cols-[17rem_1fr] sm:gap-x-8" : ""}`}>
      <div className="relative aspect-square">
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-3xl bg-secondary">
          <span className="absolute bottom-[14%] left-1/2 aspect-square w-[66%] -translate-x-1/2 rounded-full bg-linear-to-b from-[#f0cf8c] to-gold transition-transform duration-700 ease-out group-hover:-translate-y-3 dark:from-[#b98f45] dark:to-[#7d5a22]" />
          <span className="absolute inset-x-0 bottom-0 h-[20%] bg-night dark:bg-[#05141a]">
            <span className="mt-4 block border-t-2 border-dashed border-gold/60" />
          </span>
        </span>
        <span className="absolute inset-x-[-3%] bottom-[7%] aspect-[1280/751] transition-transform duration-700 ease-out group-hover:scale-105">
          <VehicleCutout slug={vehicle.slug} alt="" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px" />
        </span>
        <div className="absolute inset-x-0 top-0 px-3 pt-5 text-center">
          <p className="text-sm font-medium">{vehicle.category[locale]}</p>
          <h3 className="mt-0.5 text-2xl leading-snug text-brand dark:text-white">
            <bdi>{name}</bdi>
          </h3>
        </div>
      </div>

      <div className={`flex flex-1 flex-col pt-5 ${isList ? "sm:justify-center sm:pt-0" : ""}`}>
        {isList && (
          <p className="mb-4 hidden max-w-xl leading-relaxed text-muted-foreground sm:block md:text-lg">
            {vehicle.description[locale]}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          {specs.map(({ icon: Icon, label }) => (
            <span key={label} className="flex items-center gap-1.5">
              <Icon className="h-4 w-4 shrink-0 text-brand" />
              {label}
            </span>
          ))}
        </div>
        <div className={`flex items-end justify-between gap-3 pt-4 ${isList ? "" : "mt-auto"}`}>
          <p className="text-sm text-muted-foreground">
            {t("priceLabel")}
            <span className="block text-base font-bold text-foreground">
              <VehiclePrice priceFrom={vehicle.priceFrom} />
            </span>
          </p>
          <Link
            href={`/fleet/${vehicle.slug}`}
            aria-label={`${t("viewSpecs")}: ${name}`}
            className="shrink-0 py-2 text-sm font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:decoration-current"
          >
            {t("viewSpecs")}
          </Link>
        </div>
        <div className={`mt-4 flex items-center gap-2 ${isList ? "sm:max-w-sm" : ""}`}>
          <Link
            href={{ pathname: "/booking", query: { car: vehicle.slug } }}
            aria-label={`${t("book")}: ${name}`}
            className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
          >
            {tCommon("bookNow")}
          </Link>
          <a
            href={whatsappUrl(t("whatsappCar", { car: name }))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${tCommon("whatsapp")}: ${name}`}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success/10 text-success transition-colors hover:bg-success/20"
          >
            <FaWhatsapp className="h-5 w-5" />
          </a>
        </div>
      </div>
    </article>
  );
}
