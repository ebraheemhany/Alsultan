"use client";

import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider } from "@base-ui/react/slider";
import { useLocale, useTranslations } from "next-intl";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { serviceIcons } from "@/components/serviceIcons";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useMoney } from "@/lib/currency";
import { activeCount, noFilters, type Filters, type Recommendation } from "@/lib/fleetFilters";
import { asLocale } from "@/lib/seo";
import { ClassPicker } from "./ClassPicker";

const BARS = 16;

export const toolbarButtonClass =
  "flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-medium transition-colors hover:bg-muted data-popup-open:bg-muted";

interface FleetFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  recommendations: Recommendation[];
  /** أسعار العربيات اللي ليها سعر */
  prices: number[];
  /** أعلى قيمة في شريط الميزانية، وصفر = مفيش أسعار فالجزء ده مش بيظهر */
  maxPrice: number;
  count: number;
  /** عدد العربيات لو الاختيار ده اتضاف على الفلاتر الحالية */
  countWith: (patch: Partial<Filters>) => number;
}

export function FleetFilters({ filters, onChange, recommendations, prices, maxPrice, count, countWith }: FleetFiltersProps) {
  const t = useTranslations("Fleet");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const active = activeCount(filters);
  const update = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <Sheet>
      <SheetTrigger className={toolbarButtonClass}>
        <SlidersHorizontal className="h-4 w-4" />
        {t("filters")}
        {active > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
            {active}
          </span>
        )}
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 border-border bg-card p-0 text-foreground data-[side=right]:w-[min(28rem,88vw)] data-[side=right]:sm:max-w-none"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-5">
          <SheetTitle className="font-heading text-2xl leading-snug font-semibold">{t("filters")}</SheetTitle>
          <SheetClose
            aria-label={tCommon("close")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </SheetClose>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto overscroll-contain px-6 py-6">
          <Section title={t("carClass")}>
            <ClassPicker
              value={filters.group}
              onChange={(group) => update({ group })}
              countFor={(group) => countWith({ group })}
              className="grid-cols-2"
            />
          </Section>

          <Section title={t("recommendedFor")}>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {recommendations.map(({ slug, name, icon }) => {
                const Icon = serviceIcons[icon];
                const isActive = filters.service === slug;
                const matches = countWith({ service: slug });
                return (
                  <button
                    key={slug}
                    type="button"
                    aria-pressed={isActive}
                    disabled={matches === 0 && !isActive}
                    onClick={() => update({ service: isActive ? null : slug })}
                    className={`flex min-h-15 w-full items-center gap-3.5 px-4 py-2.5 text-start text-sm transition-colors -outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                      isActive ? "bg-primary/10" : "enabled:hover:bg-muted"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isActive ? "bg-primary text-primary-foreground" : "bg-brand/10 text-brand"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className={`flex-1 font-semibold ${isActive ? "text-brand" : ""}`}>
                      {name[locale]}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{matches}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isActive ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/50"
                      }`}
                    >
                      {isActive && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </Section>

          {maxPrice > 0 && (
            <Budget
              value={filters.budget ?? [0, maxPrice]}
              max={maxPrice}
              prices={prices}
              onChange={([from, to]) => update({ budget: from === 0 && to === maxPrice ? null : [from, to] })}
            />
          )}
        </div>

        <div className="flex shrink-0 flex-wrap-reverse items-center justify-center gap-x-5 gap-y-1 border-t border-border px-6 py-4">
          <button
            type="button"
            disabled={active === 0}
            onClick={() => onChange(noFilters)}
            className="py-2 text-sm font-semibold whitespace-nowrap text-muted-foreground underline-offset-4 enabled:hover:text-foreground enabled:hover:underline disabled:opacity-50"
          >
            {t("clearFilters")}
          </button>
          <SheetClose className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-5 whitespace-nowrap text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/80">
            {count > 0 ? t("showCars", { count }) : t("noCars")}
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-sans text-base font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Budget({
  value,
  max,
  prices,
  onChange,
}: {
  value: [number, number];
  max: number;
  prices: number[];
  onChange: (value: [number, number]) => void;
}) {
  const t = useTranslations("Fleet");
  const money = useMoney();
  const direction = useLocale() === "ar" ? "rtl" : "ltr";
  const step = max / BARS;
  const bars = Array.from(
    { length: BARS },
    (_, i) => prices.filter((price) => Math.min(BARS - 1, Math.floor(price / step)) === i).length,
  );
  const tallest = Math.max(...bars);

  return (
    <Section
      title={t("budget")}
      aside={
        <span className="text-xs text-muted-foreground">{`${money(value[0])} – ${money(value[1])}`}</span>
      }
    >
      <div aria-hidden="true" className="mb-2 flex h-14 items-end gap-0.5">
        {bars.map((amount, i) => (
          <span
            key={i}
            style={{ height: `${Math.max(4, (amount / tallest) * 100)}%` }}
            className={`flex-1 rounded-sm ${
              (i + 1) * step > value[0] && i * step < value[1] ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
      <DirectionProvider direction={direction}>
        <Slider.Root
          value={value}
          min={0}
          max={max}
          step={100}
          thumbAlignment="edge"
          onValueChange={(next) => onChange([...next] as [number, number])}
        >
          <Slider.Control className="flex w-full touch-none items-center py-3 select-none">
            <Slider.Track className="h-1 w-full rounded-full bg-muted">
              <Slider.Indicator className="rounded-full bg-primary" />
              {[t("budgetFrom"), t("budgetTo")].map((label, index) => (
                <Slider.Thumb
                  key={index}
                  index={index}
                  aria-label={label}
                  className="size-5 rounded-full border-2 border-primary bg-white shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-primary/40"
                />
              ))}
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
      </DirectionProvider>
    </Section>
  );
}
