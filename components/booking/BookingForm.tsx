"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check, Route } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa6";
import { VehiclePrice } from "@/components/fleet/VehiclePrice";
import { useRouter } from "@/i18n/navigation";
import { readDraft, saveDraft, useDraftReady } from "@/lib/booking/draft";
import type { MessageLabels } from "@/lib/booking/message";
import { changeTripType } from "@/lib/booking/tripType";
import {
  emptyBooking,
  hasCoordinates,
  type BookingRequest,
  type MapPoint,
  type TripType,
} from "@/lib/booking/types";
import { validateBooking } from "@/lib/booking/validate";
import { airportPoints } from "@/lib/data/airports";
import type { Vehicle } from "@/lib/data/fleet";
import { formatDuration } from "@/lib/format";
import type { RouteResult } from "@/lib/geo";
import { asLocale } from "@/lib/seo";
import { BookingHeader } from "./BookingHeader";
import { DateField } from "./DateField";
import { BookingSent } from "./BookingSent";
import { Field } from "./Field";
import { TimeField } from "./TimeField";
import { TripPanel } from "./TripPanel";
import { useBookingSubmit } from "./useBookingSubmit";
import { VehicleSelect } from "./VehicleSelect";

const RouteMap = dynamic(() => import("@/components/map/RouteMap"), { ssr: false });

interface BookingFormProps {
  vehicles: Vehicle[];
  messageLabels: MessageLabels;
  initialTripType?: TripType;
  initialVehicle?: string;
  destination?: MapPoint;
}

/** الخطوة الأولى: الرحلة والعربية. بيانات العميل في CompleteForm */
export function BookingForm(props: BookingFormProps) {
  const draftReady = useDraftReady();
  return <TripForm key={String(draftReady)} draftReady={draftReady} {...props} />;
}

function TripForm({
  draftReady,
  vehicles,
  messageLabels,
  initialTripType,
  initialVehicle,
  destination,
}: BookingFormProps & { draftReady: boolean }) {
  const t = useTranslations("Booking");
  const locale = asLocale(useLocale());
  const airports = airportPoints(locale);
  const router = useRouter();
  // الاختيار اللي جاي في الرابط بيتطبق مرة واحدة، عشان الرجوع للصفحة مايلغيش تعديل العميل
  const fromLink = useSearchParams().size > 0;
  const formRef = useRef<HTMLFormElement>(null);
  const [booking, setBooking] = useState<BookingRequest>(() => {
    // اختيار من رابط صريح (صفحة خدمة أو عربية) أهم من نوع رحلة قديم متساب
    const start = { ...emptyBooking, ...(draftReady ? readDraft() : null), distanceKm: null };
    if (!fromLink) return start;
    const dropoff = destination ?? start.dropoff;
    return {
      ...start,
      ...changeTripType({ ...start, dropoff }, initialTripType ?? start.tripType, airports),
      vehicle: initialVehicle ?? start.vehicle,
    };
  });
  useEffect(() => {
    if (draftReady) saveDraft(booking);
  }, [booking, draftReady]);
  useEffect(() => {
    if (draftReady && fromLink) window.history.replaceState(null, "", window.location.pathname);
  }, [draftReady, fromLink]);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const vehicle = vehicles.find(({ slug }) => slug === booking.vehicle) ?? null;
  const validate = () => validateBooking(booking, { seats: vehicle?.seats, contact: false });
  // رسايل الخطأ جاهزة للعرض، وبتبدأ تظهر بعد أول ضغطة على التالي
  const errors = Object.fromEntries(
    Object.entries(showErrors ? validate() : {}).map(([key, error]) => [key, t(`errors.${error}`)]),
  ) as Partial<Record<keyof BookingRequest, string>>;
  const { pickup, dropoff, distanceKm } = booking;
  const { sent, send, edit } = useBookingSubmit(booking, vehicle, messageLabels);

  const update = (patch: Partial<BookingRequest>) =>
    setBooking((prev) => ({ ...prev, ...patch }));

  const bind = <K extends keyof BookingRequest>(key: K) => ({
    id: key,
    value: booking[key],
    error: errors[key],
    onChange: (value: BookingRequest[K]) => update({ [key]: value }),
  });

  const setRoute = useCallback((route: RouteResult | null) => {
    setBooking((prev) => ({ ...prev, distanceKm: route?.km ?? null }));
    setMinutes(route?.minutes ?? null);
  }, []);

  /** بينفذ الخطوة لو الرحلة كاملة، وإلا بيقف عند أول خانة ناقصة */
  const whenComplete = (action: () => void) => {
    if (Object.keys(validate()).length === 0) return action();
    setShowErrors(true);
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    );
  };

  if (sent) return <BookingSent {...sent} onEdit={edit} />;

  const hasRoute = hasCoordinates(pickup) && hasCoordinates(dropoff);
  const routeText = !hasRoute
    ? t("mapHint")
    : distanceKm === null
      ? "..."
      : t("km", { km: distanceKm });

  return (
    <>
      <BookingHeader vehicle={vehicle} />
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          whenComplete(() => router.push("/booking/complete"));
        }}
        className="container-page grid grid-cols-1 gap-5 py-8 md:py-10 lg:grid-cols-2"
      >
        <TripPanel trip={booking} update={update} errors={errors}>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            <span className="relative flex h-5 w-5 shrink-0">
              <input
                type="checkbox"
                checked={booking.roundTrip}
                onChange={(event) => update({ roundTrip: event.target.checked })}
                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-muted-foreground/50 bg-card transition-colors checked:border-primary checked:bg-primary"
              />
              <Check
                strokeWidth={3}
                className="pointer-events-none absolute inset-0 m-auto h-3.5 w-3.5 text-primary-foreground opacity-0 peer-checked:opacity-100"
              />
            </span>
            {t("roundTrip")}
          </label>
          {booking.roundTrip && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <DateField {...bind("returnDate")} variant="panel" label={t("returnDate")} placeholder={t("returnDate")} min={booking.date} />
              <TimeField {...bind("returnTime")} variant="panel" label={t("returnTime")} placeholder={t("returnTime")} />
            </div>
          )}
          <p className="pb-2 text-sm text-muted-foreground">{t("cairoTime")}</p>
          <Field id="vehicle" label={t("vehicle")}>
            <VehicleSelect
              id="vehicle"
              vehicles={vehicles}
              value={booking.vehicle}
              onChange={(slug) => update({ vehicle: slug })}
            />
          </Field>
        </TripPanel>

        <section
          aria-label={t("routePreview")}
          className="relative isolate h-[28rem] overflow-hidden rounded-3xl bg-secondary lg:h-full lg:min-h-[34rem]"
        >
          <div className="absolute inset-0 z-0">
            <RouteMap
              from={hasCoordinates(pickup) ? pickup : null}
              to={hasCoordinates(dropoff) ? dropoff : null}
              onRoute={setRoute}
            />
          </div>
          <div className="pointer-events-none absolute start-4 top-4 z-10 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-3xl bg-night px-5 py-3 text-white shadow-lg">
            <Route className="h-5 w-5 shrink-0 text-gold" />
            <div>
              <p className="font-semibold">{routeText}</p>
              {minutes !== null && (
                <p className="text-sm text-white/75">
                  {t("driveTime", { time: formatDuration(minutes, locale) })}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-5 rounded-3xl bg-night p-5 text-white sm:p-6 lg:col-span-2 lg:flex-row lg:items-center lg:justify-between dark:bg-card">
          <div>
            <p className={`font-semibold text-gold ${vehicle?.priceFrom ? "text-2xl" : "text-lg"}`}>
              {vehicle?.priceFrom ? <VehiclePrice priceFrom={vehicle.priceFrom} /> : t("priceNote")}
            </p>
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="mt-2 text-sm font-semibold text-[#ffb4a8]">
                {t("fixErrors")}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="submit"
              className="flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-full bg-gold px-5 font-semibold text-night transition-opacity hover:opacity-90 sm:px-12 sm:text-lg"
            >
              {t("next")}
              <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label={t("viaWhatsapp")}
              title={t("viaWhatsapp")}
              onClick={() => whenComplete(() => void send("whatsapp"))}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/25 transition-colors hover:border-gold hover:text-gold"
            >
              <FaWhatsapp className="h-5 w-5" />
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
