"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeftRight, ArrowRight, CarFront, Users } from "lucide-react";
import { useDriveIn, VehicleCutout } from "@/components/fleet/VehicleImage";
import { useDrivingRoute } from "@/components/map/useDrivingRoute";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useRouter } from "@/i18n/navigation";
import { readDraft, saveDraft, useDraftReady } from "@/lib/booking/draft";
import { changeTripType, swapPlaces } from "@/lib/booking/tripType";
import { emptyBooking, TRIP_TYPES, type BookingRequest, type TripType } from "@/lib/booking/types";
import { airportPoints } from "@/lib/data/airports";
import type { Vehicle } from "@/lib/data/fleet";
import { formatDuration } from "@/lib/format";
import { asLocale } from "@/lib/seo";
import { CounterField } from "./CounterField";
import { DateField } from "./DateField";
import { controlClassFor, Field } from "./Field";
import { cellAnchor, PickerHeader, pickerClass } from "./picker";
import { PlaceField } from "./PlaceField";
import { TimeField } from "./TimeField";
import { tripIcons } from "./TripPanel";
import { VehicleSelect } from "./VehicleSelect";

/** العربية اللي في المشهد لحد ما العميل يختار، من المقترح لنوع الرحلة */
const suggestedCar: Record<TripType, string> = {
  fromAirport: "mercedes-e200",
  toAirport: "mercedes-e200",
  city: "hyundai-tucson",
  intercity: "chery-tiggo-8",
  wedding: "wedding-limousine",
  business: "mercedes-maybach",
};

interface SearchBarProps {
  vehicles: Vehicle[];
  tripType?: TripType;
}

/**
 * لوحة بداية الحجز: العربية على الطريق بين مكان الانطلاق والوجهة، وتحتها التفاصيل.
 * كل اختيار بيتحفظ على طول، فلو العميل ضغط "احجز الآن" على أي عربية بيلاقي رحلته مكتوبة.
 */
export function SearchBar(props: SearchBarProps) {
  const draftReady = useDraftReady();
  return <Bar key={String(draftReady)} draftReady={draftReady} {...props} />;
}

function Bar({ vehicles, tripType, draftReady }: SearchBarProps & { draftReady: boolean }) {
  const t = useTranslations("Booking");
  const locale = asLocale(useLocale());
  const router = useRouter();
  const airports = airportPoints(locale);
  const [trip, setTrip] = useState<BookingRequest>(() => {
    const start = { ...emptyBooking, ...(draftReady ? readDraft() : null) };
    return { ...start, ...changeTripType(start, tripType ?? start.tripType, airports) };
  });
  const route = useDrivingRoute(trip.pickup, trip.dropoff);
  const car = vehicles.find(({ slug }) => slug === trip.vehicle)?.slug ?? suggestedCar[trip.tripType];

  const update = (patch: Partial<BookingRequest>) => {
    const next = { ...trip, ...patch };
    setTrip(next);
    saveDraft(next);
  };

  return (
    <form
      aria-label={t("title")}
      onSubmit={(event) => {
        event.preventDefault();
        saveDraft(trip);
        router.push("/booking");
      }}
      className="relative isolate rounded-[1.75rem] bg-linear-to-b from-night to-[#14606d] to-55% text-white shadow-2xl shadow-black/30 [--car:14rem] md:rounded-[2rem] md:to-[6.5rem] lg:[--car:19rem] xl:[--car:22.5rem]"
    >
      {/* الشمس ورا العربية، والطريق بيغطي نصها اللي تحت */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] max-md:hidden">
        <Sun className="top-2 w-48 lg:w-60 xl:w-72" />
      </div>
      <div className="px-2 pt-2 md:px-3 md:pt-3">
        {/* من أول التابلت نص الأنواع يمين العربية ونصها شمالها */}
        <div
          role="group"
          aria-label={t("tripType")}
          className="grid grid-cols-3 gap-1 sm:grid-cols-6 md:grid-cols-[repeat(3,minmax(0,1fr))_var(--car)_repeat(3,minmax(0,1fr))]"
        >
          {TRIP_TYPES.map((type, index) => {
            const Icon = tripIcons[type];
            const isActive = type === trip.tripType;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={isActive}
                onClick={() => update(changeTripType(trip, type, airports))}
                className={`flex min-h-15 min-w-0 flex-col items-center justify-center gap-1.5 rounded-[1.25rem] px-1 py-2 text-xs leading-tight font-semibold transition-colors md:min-h-17 lg:text-sm xl:text-[0.9375rem] ${
                  index === 3 ? "md:col-start-5" : ""
                } ${isActive ? "bg-gold text-night" : "text-white/85 hover:bg-white/10 hover:text-white"}`}
              >
                <Icon
                  strokeWidth={1.75}
                  className={`h-5 w-5 shrink-0 xl:h-6 xl:w-6 ${isActive ? "" : "text-gold"}`}
                />
                <span className="max-w-full text-center wrap-break-word">{t(`types.${type}`)}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 grid gap-x-1 md:-mx-3 md:mt-1 md:grid-cols-[minmax(0,1fr)_var(--car)_minmax(0,1fr)] md:border-t md:border-white/10 md:bg-night md:px-3 md:pt-1">
          <div className="relative grid auto-rows-fr gap-2 md:contents max-md:[&_[data-field-cell]]:pe-17">
            <div className="grid md:col-start-1 md:row-start-1">
              <PlaceField
                id="bar-pickup"
                variant="glass"
                marker="A"
                label={t("pickup")}
                airport={trip.tripType === "fromAirport"}
                value={trip.pickup}
                onChange={(pickup) => update({ pickup })}
              />
            </div>
            <div className="grid md:col-start-3 md:row-start-1">
              <PlaceField
                id="bar-dropoff"
                variant="glass"
                marker="B"
                label={t("dropoff")}
                airport={trip.tripType === "toAirport"}
                value={trip.dropoff}
                onChange={(dropoff) => update({ dropoff })}
              />
            </div>
            <button
              type="button"
              aria-label={t("swap")}
              title={t("swap")}
              onClick={() => update(swapPlaces(trip, airports))}
              className="absolute end-3 top-1/2 z-10 -mt-5.5 flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-night text-gold transition-[rotate,background-color,color] duration-300 hover:rotate-180 hover:bg-gold hover:text-night md:relative md:end-auto md:top-auto md:col-span-full md:row-start-2 md:mt-0 md:h-10 md:w-10 md:place-self-center"
            >
              <ArrowLeftRight className="h-4 w-4 max-md:rotate-90" />
            </button>
          </div>

          <div aria-hidden="true" className="relative h-30 md:col-start-2 md:row-start-1 md:h-auto">
            <div className="absolute inset-0 -z-10 md:hidden">
              <Sun className="top-3 w-36" />
            </div>
            <StageCar slug={car} />
          </div>

          <div
            role="status"
            className="relative flex h-11 items-center justify-center gap-1 max-md:before:absolute max-md:before:-inset-x-2 max-md:before:-top-12 max-md:before:-bottom-px max-md:before:-z-10 max-md:before:border-t max-md:before:border-white/10 max-md:before:bg-night md:col-span-full md:row-start-2 md:grid md:h-17 md:grid-cols-[1fr_2.5rem_1fr]"
          >
            <span
              aria-hidden="true"
              className="absolute -inset-x-2 top-1/2 -mt-px border-t-2 border-dashed border-gold/70 md:-inset-x-3"
            />
            {route && (
              <span className="relative animate-in bg-night px-3 font-bold text-gold fade-in md:justify-self-end md:text-lg">
                {t("km", { km: route.km })}
              </span>
            )}
            {route?.minutes && (
              <span className="relative animate-in bg-night px-3 text-sm text-white/85 fade-in md:col-start-3 md:justify-self-start">
                {t("driveTime", { time: formatDuration(route.minutes, locale) })}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-b-[inherit] bg-night px-2 pb-2 md:px-3 md:pb-3">
        <div className="flex flex-col gap-1.5 rounded-[1.25rem] bg-card p-1.5 text-foreground lg:flex-row dark:bg-background">
          <div className="relative grid flex-1 auto-rows-fr grid-cols-2 max-md:[&>*:nth-child(odd)]:before:hidden md:grid-cols-4 md:[&>*:first-child]:before:hidden">
            <DateField id="bar-date" variant="bar" label={t("date")} value={trip.date} onChange={(date) => update({ date })} />
            <TimeField id="bar-time" variant="bar" label={t("time")} value={trip.time} onChange={(time) => update({ time })} />
            <PassengersField trip={trip} update={update} />
            <Field
              id="bar-vehicle"
              variant="bar"
              label={t("vehicle")}
              icon={<CarFront className="h-5 w-5 shrink-0 text-brand" />}
            >
              <VehicleSelect
                id="bar-vehicle"
                variant="bar"
                vehicles={vehicles}
                value={trip.vehicle}
                onChange={(vehicle) => update({ vehicle })}
              />
            </Field>
            <span aria-hidden="true" className="absolute inset-x-4 top-1/2 border-t border-border md:hidden" />
          </div>
          <button
            type="submit"
            className="flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-gold px-7 text-lg font-bold text-night transition-colors hover:bg-[#e8c581] xl:px-9"
          >
            {t("quickNext")}
            <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </form>
  );
}

function Sun({ className }: { className: string }) {
  return (
    <span
      className={`absolute left-1/2 aspect-square -translate-x-1/2 rounded-full bg-linear-to-b from-[#f6dca4] to-gold shadow-[0_0_5rem_1.5rem_#dcb46866] ${className}`}
    />
  );
}

/** العربية القديمة بتفضل واقفة لحد ما صورة الجديدة تحمّل، وبعدها الجديدة تدخل الطريق */
function StageCar({ slug }: { slug: string }) {
  const driveIn = useDriveIn();
  const [shown, setShown] = useState("");
  return [...new Set([shown || slug, slug])].map((car) => (
    <div
      key={car}
      className={`absolute -bottom-3 left-1/2 -ml-26 aspect-[1280/751] w-52 md:ml-[calc(var(--car)/-2)] md:w-(--car) xl:-bottom-4 ${
        car === shown ? driveIn(car) : "opacity-0"
      }`}
    >
      <VehicleCutout slug={car} alt="" sizes="(max-width: 1023px) 224px, 360px" preload onLoad={() => setShown(car)} />
    </div>
  ));
}

function PassengersField({
  trip,
  update,
}: {
  trip: BookingRequest;
  update: (patch: Partial<BookingRequest>) => void;
}) {
  const t = useTranslations("Booking");
  const [open, setOpen] = useState(false);
  return (
    <Field
      id="bar-passengers"
      variant="bar"
      label={t("passengersAndLuggage")}
      icon={<Users className="h-5 w-5 shrink-0 text-brand" />}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id="bar-passengers"
          aria-labelledby="bar-passengers-label bar-passengers"
          className={controlClassFor("bar")}
        >
          <span className="min-w-0 wrap-break-word">
            {t("passengersSummary", { passengers: trip.passengers, luggage: trip.luggage })}
          </span>
        </PopoverTrigger>
        <PopoverContent align="end" anchor={cellAnchor("bar-passengers")} className={`w-72 ${pickerClass}`}>
          <PickerHeader title={t("passengersAndLuggage")} onClose={() => setOpen(false)} />
          <div className="flex flex-col divide-y divide-border px-4">
            <CounterField
              id="bar-passengers-count"
              kind="passengers"
              variant="row"
              value={trip.passengers}
              onChange={(passengers) => update({ passengers })}
            />
            <CounterField
              id="bar-luggage-count"
              kind="luggage"
              variant="row"
              value={trip.luggage}
              onChange={(luggage) => update({ luggage })}
            />
          </div>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
