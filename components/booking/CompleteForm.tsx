"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { VehiclePrice } from "@/components/fleet/VehiclePrice";
import { Link, useRouter } from "@/i18n/navigation";
import { readDraft, saveDraft, useDraftReady } from "@/lib/booking/draft";
import type { MessageLabels } from "@/lib/booking/message";
import type { BookingSource } from "@/lib/booking/stored";
import { emptyBooking, isAirportTrip, type BookingRequest } from "@/lib/booking/types";
import { validateBooking } from "@/lib/booking/validate";
import type { Vehicle } from "@/lib/data/fleet";
import { BookingHeader } from "./BookingHeader";
import { BookingSent } from "./BookingSent";
import { BookingSummary } from "./BookingSummary";
import { controlClassFor, Field } from "./Field";
import { useBookingSubmit } from "./useBookingSubmit";

interface CompleteFormProps {
  vehicles: Vehicle[];
  messageLabels: MessageLabels;
}

/** الخطوة التانية: بيانات العميل وإرسال الحجز */
export function CompleteForm(props: CompleteFormProps) {
  // السيرفر مايعرفش الرحلة، فبيرسم الهيدر بس
  return useDraftReady() ? <DetailsForm {...props} /> : <Shell vehicle={null} />;
}

function Shell({ vehicle, children }: { vehicle: Vehicle | null; children?: React.ReactNode }) {
  const t = useTranslations("Booking");
  return (
    <>
      <BookingHeader vehicle={vehicle} heading={{ title: t("completeTitle"), lead: t("completeLead") }} />
      <div className="container-page min-h-[36rem] py-8 md:py-10">{children}</div>
    </>
  );
}

function DetailsForm({ vehicles, messageLabels }: CompleteFormProps) {
  const t = useTranslations("Booking");
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [booking, setBooking] = useState<BookingRequest>(() => ({ ...emptyBooking, ...readDraft() }));
  const vehicle = vehicles.find(({ slug }) => slug === booking.vehicle) ?? null;
  const seats = vehicle?.seats;
  // لو الصفحة اتفتحت من غير رحلة كاملة بنرجع لصفحة الحجز
  const [hasTrip] = useState(
    () => Object.keys(validateBooking(booking, { seats, contact: false })).length === 0,
  );
  useEffect(() => {
    if (!hasTrip) router.replace("/booking");
  }, [hasTrip, router]);

  const [showErrors, setShowErrors] = useState(false);
  const { sent, status, send, edit } = useBookingSubmit(booking, vehicle, messageLabels);

  if (!hasTrip) return <Shell vehicle={vehicle} />;
  if (sent) return <BookingSent {...sent} onEdit={edit} />;

  const errors = showErrors ? validateBooking(booking, { seats }) : {};
  const { name, phone, extraPhone, ...tripErrors } = errors;
  const isSaving = status === "saving";

  const bind = (key: "name" | "phone" | "extraPhone" | "flightNumber" | "notes") => {
    const error = errors[key];
    return {
      id: key,
      label: t(key),
      value: booking[key],
      disabled: isSaving,
      error: error && t(`errors.${error}`),
      onChange: (value: string) => {
        const next = { ...booking, [key]: value };
        setBooking(next);
        saveDraft(next);
      },
    };
  };

  const submit = (source: BookingSource) => {
    if (Object.keys(validateBooking(booking, { seats })).length === 0) return void send(source);
    setShowErrors(true);
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    );
  };

  const problem = Object.keys(tripErrors).length > 0
    ? "reviewTrip"
    : name || phone || extraPhone
      ? "fixErrors"
      : status === "failed"
        ? "saveFailed"
        : null;

  return (
    <Shell vehicle={vehicle}>
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit("site");
        }}
        className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_24rem] lg:gap-8 xl:grid-cols-[1fr_28rem]"
      >
        <section className="rounded-3xl border border-border bg-card p-4 sm:p-6">
          <h2 className="text-2xl leading-snug">{t("contactSection")}</h2>
          <p className="mt-1 mb-5 text-muted-foreground">{t("contactLead")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="sm:col-span-full">
              <TextField {...bind("name")} autoComplete="name" />
            </div>
            <TextField {...bind("phone")} type="tel" autoComplete="tel" dir="ltr" placeholder="+20 1xx xxx xxxx" />
            <TextField {...bind("extraPhone")} hint={t("optional")} type="tel" dir="ltr" />
            {isAirportTrip(booking.tripType) && (
              <div className="sm:col-span-full">
                <TextField {...bind("flightNumber")} hint={t("optional")} placeholder="MS 777" dir="ltr" />
                <p className="mt-1.5 mb-1 text-sm text-muted-foreground">{t("flightHint")}</p>
              </div>
            )}
            <div className="sm:col-span-full">
              <TextField {...bind("notes")} hint={t("optional")} multiline />
            </div>
          </div>
        </section>

        <BookingSummary booking={booking} vehicle={vehicle}>
          <p className={`font-semibold text-gold ${vehicle?.priceFrom ? "text-2xl" : "text-lg"}`}>
            {vehicle?.priceFrom ? <VehiclePrice priceFrom={vehicle.priceFrom} /> : t("priceNote")}
          </p>
          {problem && (
            <p role="alert" className="mt-3 text-sm font-semibold text-[#ffb4a8]">
              {t(problem)}
            </p>
          )}
          <div className="mt-5 space-y-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-5 text-lg font-semibold text-night transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <ShieldCheck className="h-5 w-5 shrink-0" />
              {t(isSaving ? "saving" : "submit")}
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => submit("whatsapp")}
              className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full border border-white/25 px-5 font-semibold transition-colors hover:border-gold hover:text-gold disabled:opacity-60"
            >
              <FaWhatsapp className="h-5 w-5 shrink-0" />
              {t("viaWhatsapp")}
            </button>
          </div>
          <p className="mt-4 text-center text-sm text-white/80">{t("noCharge")}</p>
          <p className="mt-2 text-center text-sm leading-relaxed text-white/65">
            {t.rich("agree", {
              terms: (chunks) => (
                <Link href="/terms-conditions" target="_blank" className="underline hover:text-gold">
                  {chunks}
                </Link>
              ),
              privacy: (chunks) => (
                <Link href="/privacy-policy" target="_blank" className="underline hover:text-gold">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </BookingSummary>
      </form>
    </Shell>
  );
}

function TextField({
  id,
  label,
  hint,
  error,
  onChange,
  multiline = false,
  ...props
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
} & Pick<React.ComponentProps<"input">, "type" | "autoComplete" | "dir" | "placeholder" | "disabled">) {
  const control = {
    id,
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    className: `${controlClassFor("box")} rtl:text-right`,
  };
  const { type, ...shared } = props;
  return (
    <Field id={id} label={label} hint={hint} error={error} variant="box">
      {multiline ? (
        <textarea rows={3} maxLength={800} {...control} {...shared} className={`${control.className} resize-none`} />
      ) : (
        <input type={type} maxLength={100} {...control} {...shared} />
      )}
    </Field>
  );
}
