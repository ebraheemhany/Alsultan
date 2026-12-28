"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  ArrowUpDown,
  BriefcaseBusiness,
  CarFront,
  Heart,
  PlaneLanding,
  PlaneTakeoff,
  Route,
} from "lucide-react";
import { changeTripType, swapPlaces } from "@/lib/booking/tripType";
import { TRIP_TYPES, type BookingRequest, type TripType } from "@/lib/booking/types";
import { airportPoints } from "@/lib/data/airports";
import { asLocale } from "@/lib/seo";
import { CounterField } from "./CounterField";
import { DateField } from "./DateField";
import { PlaceField } from "./PlaceField";
import { TimeField } from "./TimeField";

export const tripIcons: Record<TripType, React.ElementType> = {
  fromAirport: PlaneLanding,
  toAirport: PlaneTakeoff,
  city: CarFront,
  intercity: Route,
  wedding: Heart,
  business: BriefcaseBusiness,
};

function Point({ letter, children }: { letter: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-20 items-center rounded-2xl ps-4 pe-14">
      <span
        aria-hidden="true"
        className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-night"
      >
        {letter}
      </span>
      {children}
    </div>
  );
}

/** أقدم موعد ممكن يتسجل من الداشبورد */
const FIRST_DAY = "2020-01-01";

/** نوع الرحلة والمكان والموعد والركاب: في صفحة الحجز، وفي فورم الحجز في الداشبورد */
export function TripPanel({
  trip,
  update,
  errors = {},
  staff = false,
  children,
}: {
  trip: BookingRequest;
  update: (patch: Partial<BookingRequest>) => void;
  /** رسايل الخطأ جاهزة للعرض */
  errors?: Partial<Record<keyof BookingRequest, string>>;
  /** في الداشبورد: من غير الكلام الموجه للعميل، ومسموح بموعد فات */
  staff?: boolean;
  /** خانات إضافية تحت العدادات */
  children?: React.ReactNode;
}) {
  const t = useTranslations("Booking");
  const airports = airportPoints(asLocale(useLocale()));
  const setType = (type: TripType) => update(changeTripType(trip, type, airports));

  return (
    <div className="space-y-6 rounded-3xl border border-border bg-card p-4 sm:p-6">
      <div>
        <div role="group" aria-label={t("tripType")} className="grid grid-cols-2 gap-2">
          {TRIP_TYPES.map((type) => {
            const Icon = tripIcons[type];
            const isActive = type === trip.tripType;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={isActive}
                onClick={() => setType(type)}
                className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3 max-[430px]:gap-2 max-[430px]:px-3 max-[430px]:text-sm text-start leading-snug font-semibold transition-colors ${
                  isActive ? "bg-night text-white dark:bg-gold dark:text-night" : "bg-muted hover:bg-secondary"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${isActive ? "text-gold dark:text-night" : "text-brand"}`}
                />
                <span className="min-w-0 wrap-break-word">{t(`types.${type}`)}</span>
              </button>
            );
          })}
        </div>
        {!staff && <p className="mt-3 text-sm text-muted-foreground">{t(`typeHints.${trip.tripType}`)}</p>}
      </div>

      <div className="relative rounded-2xl bg-muted">
        <span
          aria-hidden="true"
          className="absolute start-[2.1875rem] top-13 bottom-13 border-s-2 border-dashed border-gold"
        />
        <Point letter="A">
          <PlaceField
            id="pickup"
            variant="point"
            label={t("pickup")}
            airport={trip.tripType === "fromAirport"}
            value={trip.pickup}
            error={errors.pickup}
            onChange={(pickup) => update({ pickup })}
          />
        </Point>
        <div className="relative ms-17 me-4 border-t border-border">
          <button
            type="button"
            aria-label={t("swap")}
            onClick={() => update(swapPlaces(trip, airports))}
            className="absolute end-0 top-0 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-night text-gold transition-transform duration-300 hover:rotate-180 dark:bg-gold dark:text-night"
          >
            <ArrowUpDown className="h-5 w-5" />
          </button>
        </div>
        <Point letter="B">
          <PlaceField
            id="dropoff"
            variant="point"
            label={t("dropoff")}
            airport={trip.tripType === "toAirport"}
            value={trip.dropoff}
            error={errors.dropoff}
            onChange={(dropoff) => update({ dropoff })}
          />
        </Point>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <DateField
            id="date"
            variant="panel"
            label={t("date")}
            value={trip.date}
            min={staff ? FIRST_DAY : undefined}
            error={errors.date}
            onChange={(date) => update({ date })}
          />
          <TimeField
            id="time"
            variant="panel"
            label={t("time")}
            value={trip.time}
            error={errors.time}
            onChange={(time) => update({ time })}
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row lg:max-xl:flex-col">
          <CounterField
            id="passengers"
            kind="passengers"
            value={trip.passengers}
            error={errors.passengers}
            onChange={(passengers) => update({ passengers })}
          />
          <CounterField
            id="luggage"
            kind="luggage"
            value={trip.luggage}
            error={errors.luggage}
            onChange={(luggage) => update({ luggage })}
          />
        </div>
        {children}
      </div>
    </div>
  );
}
