"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Link } from "@/i18n/navigation";
import type { Vehicle, VehicleGroup } from "@/lib/data/fleet";
import { asLocale } from "@/lib/seo";
import { useVehicleSpecs } from "./VehicleCard";
import { VehiclePrice } from "@/components/fleet/VehiclePrice";
import { VehicleCutout } from "./VehicleImage";

const groups = ["luxury", "suv", "group"] as const satisfies VehicleGroup[];
/** أركان الجراج الأربعة من فوق ومن تحت، بنسبة العرض */
const bayTop = [5, 27.5, 50, 72.5, 95];
const bayBottom = [0, 25, 50, 75, 100];

export function FleetShowroom({ vehicles }: { vehicles: Vehicle[] }) {
  const t = useTranslations("Home");
  const tFleet = useTranslations("Fleet");
  const locale = asLocale(useLocale());
  // الفئة اللي مفيهاش عربيات ظاهرة مابتظهرش
  const shownGroups = groups.filter((key) => vehicles.some((vehicle) => vehicle.group === key));
  const [group, setGroup] = useState<VehicleGroup>(shownGroups[0]);
  const [selected, setSelected] = useState(0);
  const cars = vehicles.filter((vehicle) => vehicle.group === group).slice(0, 4);
  const car = cars[selected];
  const specs = useVehicleSpecs(car);

  return (
    <section className="overflow-x-clip bg-secondary pt-20 md:pt-28 dark:bg-background">
      <div className="container-page">
        <SectionHeader title={t("fleetTitle")}>
          <div role="tablist" className="flex max-w-full overflow-x-auto rounded-full bg-card p-1">
            {shownGroups.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`showroom-tab-${key}`}
                aria-selected={group === key}
                aria-controls="showroom-panel"
                onClick={() => {
                  setGroup(key);
                  setSelected(0);
                }}
                className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors sm:px-5 ${
                  group === key
                    ? "bg-night text-white dark:bg-gold dark:text-night"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tFleet(`groups.${key}`)}
              </button>
            ))}
          </div>
        </SectionHeader>
      </div>

      <div role="tabpanel" id="showroom-panel" aria-labelledby={`showroom-tab-${group}`}>
        <div className="container-page mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="max-w-2xl text-muted-foreground">{t("fleetLead")}</p>
          <Link href="/fleet" className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            {t("fleetAll")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="container-page overflow-x-clip">
          <div className="grid grid-cols-1 items-end gap-x-6 gap-y-6 lg:grid-cols-[13rem_1fr_13rem]">
            <div className="relative z-10 lg:col-span-3" aria-live="polite">
              <h3
                key={car.slug}
                className="animate-in text-center text-[clamp(2.25rem,10vw,8.5rem)] leading-[1.2] font-bold whitespace-nowrap text-brand duration-700 fade-in dark:text-white"
              >
                <bdi>{car.name[locale]}</bdi>
              </h3>
            </div>
            <div className="relative -mt-6 sm:-mt-12 lg:order-2 lg:-mt-16 xl:-mx-16">
              <div
                aria-hidden="true"
                className="absolute bottom-[26%] left-1/2 aspect-square w-[54%] -translate-x-1/2 rounded-full bg-linear-to-b from-[#f0cf8c] to-gold dark:from-[#b98f45] dark:to-[#7d5a22]"
              />
              <div className="relative z-20 mx-auto aspect-[1280/751] max-w-3xl">
                {/* الباقي متحمل ومخفي عشان التبديل يبقى فوري */}
                {cars.map(({ slug, name }) => (
                  <VehicleCutout
                    key={slug}
                    slug={slug}
                    alt={slug === car.slug ? name[locale] : ""}
                    sizes="(max-width: 768px) 100vw, 768px"
                    className={
                      slug === car.slug ? "animate-in duration-700 ease-out fade-in slide-in-from-left-40" : "invisible"
                    }
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:order-1 lg:flex-col lg:items-start lg:pb-12">
              <p className="rounded-full bg-night px-4 py-1.5 text-sm font-semibold text-white dark:bg-gold dark:text-night">
                {car.category[locale]}
              </p>
              {specs.map(({ icon: Icon, label }) => (
                <p key={label} className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-brand" />
                  {label}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 lg:order-3 lg:flex-col lg:items-start lg:pb-12">
              <p className="text-sm text-muted-foreground">
                {tFleet("priceLabel")}
                <span className="block text-xl leading-snug font-bold text-foreground lg:text-2xl">
                  <VehiclePrice priceFrom={car.priceFrom} />
                </span>
              </p>
              <Link
                href={{ pathname: "/booking", query: { car: car.slug } }}
                className="flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 py-2 font-semibold whitespace-nowrap text-primary-foreground transition-opacity hover:opacity-90"
              >
                {tFleet("book")}
                <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>

        <div className="relative mt-20 flow-root bg-night text-white sm:mt-32">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-3 border-t-2 border-dashed border-gold/60 sm:top-5 lg:top-8"
          />
          <div className="container-page relative flow-root">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-x-4 inset-y-0 h-full w-[calc(100%-2rem)] sm:inset-x-6 sm:w-[calc(100%-3rem)] lg:inset-x-8 lg:w-[calc(100%-4rem)] rtl:-scale-x-100"
            >
              <defs>
                <linearGradient id="bay-light" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#dcb468" stopOpacity="0.6" />
                  <stop offset="1" stopColor="#dcb468" stopOpacity="0.08" />
                </linearGradient>
              </defs>
              {cars.map(({ slug }, i) => (
                <polygon
                  key={slug}
                  points={`${bayTop[i]},0 ${bayTop[i + 1]},0 ${bayBottom[i + 1]},100 ${bayBottom[i]},100`}
                  fill="url(#bay-light)"
                  className={`transition-opacity duration-500 ${i === selected ? "" : "opacity-0"}`}
                />
              ))}
              {bayTop.map((x, i) => (
                <line
                  key={x}
                  x1={x}
                  y1="0"
                  x2={bayBottom[i]}
                  y2="100"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="2"
                  className={`transition-colors duration-500 ${
                    i === selected || i === selected + 1 ? "stroke-gold" : "stroke-white/20"
                  }`}
                />
              ))}
            </svg>
            <ul className="relative -mt-8 grid grid-cols-4 sm:-mt-14 lg:-mt-20">
              {cars.map(({ slug, name, category }, i) => {
                const isActive = i === selected;
                return (
                  <li key={slug}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelected(i)}
                      className="group flex h-full w-full flex-col items-center px-1.5 pb-6 text-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold sm:px-3 sm:pb-9"
                    >
                      <span
                        className={`relative block aspect-[1280/751] w-full max-w-60 origin-bottom transition duration-500 ${
                          isActive
                            ? "scale-110"
                            : "scale-90 brightness-75 group-hover:scale-95 group-hover:brightness-100"
                        }`}
                      >
                        <VehicleCutout slug={slug} alt="" sizes="(max-width: 640px) 25vw, 240px" />
                      </span>
                      <span
                        className={`mt-4 font-heading text-sm leading-snug font-semibold transition-colors sm:mt-6 sm:text-xl lg:text-2xl ${
                          isActive ? "text-white" : "text-white/75 group-hover:text-white"
                        }`}
                      >
                        <bdi>{name[locale]}</bdi>
                      </span>
                      <span
                        className={`mt-1.5 text-xs font-semibold transition-colors sm:text-base ${
                          isActive ? "text-gold" : "text-gold/80"
                        }`}
                      >
                        {category[locale]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
