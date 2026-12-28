"use client";

import { useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDownAZ, ArrowDownWideNarrow, ArrowUpDown, ArrowUpNarrowWide, Check, LayoutGrid, Rows3, Sparkles, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import type { Vehicle } from "@/lib/data/fleet";
import { useMoney } from "@/lib/currency";
import { filterFleet, noFilters, sortFleet, type Filters, type Recommendation, type Sort } from "@/lib/fleetFilters";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";
import { ClassPicker } from "./ClassPicker";
import { FleetFilters, toolbarButtonClass } from "./FleetFilters";
import { VehicleCard } from "./VehicleCard";

const views = [
  { value: "list", icon: Rows3 },
  { value: "grid", icon: LayoutGrid },
] as const;

const sortIcons: Record<Sort, React.ElementType> = {
  featured: Sparkles,
  name: ArrowDownAZ,
  priceAsc: ArrowUpNarrowWide,
  priceDesc: ArrowDownWideNarrow,
};

export function FleetBrowser({
  vehicles,
  recommendations,
}: {
  vehicles: Vehicle[];
  recommendations: Recommendation[];
}) {
  const t = useTranslations("Fleet");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const money = useMoney();
  const { whatsappUrl } = useSite();
  const [filters, setFilters] = useState(noFilters);
  const [sort, setSort] = useState<Sort>("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const visible = sortFleet(filterFleet(vehicles, filters, recommendations), sort, locale);
  // الميزانية والترتيب بالسعر بيظهروا لوحدهم أول ما عربيتين على الأقل يبقى ليهم سعر
  const prices = vehicles.flatMap(({ priceFrom }) => priceFrom ?? []);
  const maxPrice = prices.length > 1 ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0;
  const sorts: Sort[] = maxPrice > 0 ? ["featured", "priceAsc", "priceDesc", "name"] : ["featured", "name"];
  const update = (patch: Partial<Filters>) => setFilters((current) => ({ ...current, ...patch }));
  const countWith = (patch: Partial<Filters>) => filterFleet(vehicles, { ...filters, ...patch }, recommendations).length;
  const service = recommendations.find(({ slug }) => slug === filters.service);
  // الفئة ظاهرة في الكروت، فالشرايح للباقي بس
  const chips = [
    service && {
      label: service.name[locale],
      remove: () => update({ service: null }),
    },
    filters.budget && {
      label: `${money(filters.budget[0])} – ${money(filters.budget[1])}`,
      remove: () => update({ budget: null }),
    },
  ].filter((chip) => !!chip);

  return (
    <div className="container-page py-10 md:py-14">
      <ClassPicker
        value={filters.group}
        onChange={(group) => update({ group })}
        countFor={(group) => countWith({ group })}
        className="mb-8 grid-cols-2 md:grid-cols-4 md:gap-4"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-border pb-5">
        <h2 className="text-3xl leading-snug md:text-4xl md:leading-snug" aria-live="polite">
          {t("carsCount", { count: visible.length })}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={whatsappUrl(tCommon("whatsappGeneral"))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tCommon("whatsapp")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success/10 text-success transition-colors hover:bg-success/20"
          >
            <FaWhatsapp className="h-5 w-5" />
          </a>
          <FleetFilters
            filters={filters}
            onChange={setFilters}
            recommendations={recommendations}
            prices={prices}
            maxPrice={maxPrice}
            count={visible.length}
            countWith={countWith}
          />
          <Menu.Root modal={false}>
            <Menu.Trigger aria-label={`${t("sortLabel")}: ${t(`sorts.${sort}`)}`} className={toolbarButtonClass}>
              <ArrowUpDown className="h-4 w-4" />
              <span className="hidden text-muted-foreground sm:inline">{t("sortLabel")}:</span>
              {t(`sorts.${sort}`)}
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner align="start" sideOffset={8} className="isolate z-40">
                <Menu.Popup className="min-w-60 origin-(--transform-origin) rounded-2xl bg-popover p-1.5 text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/10 outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 dark:ring-foreground/20">
                  <Menu.RadioGroup value={sort} onValueChange={setSort}>
                    {sorts.map((value) => {
                      const Icon = sortIcons[value];
                      return (
                        <Menu.RadioItem
                          key={value}
                          value={value}
                          closeOnClick
                          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 outline-none data-checked:font-semibold data-checked:text-brand data-highlighted:bg-muted"
                        >
                          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <span className="flex-1">{t(`sorts.${value}`)}</span>
                          <Menu.RadioItemIndicator>
                            <Check className="h-4 w-4" />
                          </Menu.RadioItemIndicator>
                        </Menu.RadioItem>
                      );
                    })}
                  </Menu.RadioGroup>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
          <div className="hidden items-center gap-1 rounded-full border border-border p-1 sm:flex">
            {views.map(({ value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-label={t(`${value}View`)}
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={`flex h-9 w-11 items-center justify-center rounded-full transition-colors ${
                  view === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {chips.map(({ label, remove }) => (
            <button
              key={label}
              type="button"
              aria-label={t("removeFilter", { name: label })}
              onClick={remove}
              className="flex min-h-10 items-center gap-2 rounded-full bg-primary/15 px-4 text-sm font-semibold text-brand transition-colors hover:bg-primary/25"
            >
              {label}
              <X className="h-4 w-4" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFilters(noFilters)}
            className="min-h-10 px-3 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("clearFilters")}
          </button>
        </div>
      )}

      <div
        className={`mt-8 grid grid-cols-1 gap-x-7 gap-y-14 ${
          view === "grid" ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "sm:gap-y-8"
        }`}
      >
        {visible.map((vehicle) => (
          <VehicleCard key={vehicle.slug} vehicle={vehicle} layout={view} />
        ))}
      </div>
      {visible.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg font-semibold">{t("noCars")}</p>
          <button
            type="button"
            onClick={() => setFilters(noFilters)}
            className="mt-5 h-12 rounded-full bg-primary px-7 font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
          >
            {t("clearFilters")}
          </button>
        </div>
      )}
      <p className="mt-10 text-sm text-muted-foreground">{t("photoNote")}</p>
    </div>
  );
}
