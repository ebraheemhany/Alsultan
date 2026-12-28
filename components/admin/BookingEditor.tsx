"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { addBooking, editBooking } from "@/app/admin/actions";
import { DateField } from "@/components/booking/DateField";
import { Field } from "@/components/booking/Field";
import { TextField } from "@/components/booking/TextField";
import { TimeField } from "@/components/booking/TimeField";
import { TripPanel } from "@/components/booking/TripPanel";
import { VehicleSelect } from "@/components/booking/VehicleSelect";
import type { Locale } from "@/i18n/routing";
import { newReference, type StoredBooking } from "@/lib/booking/stored";
import { emptyBooking, hasCoordinates, isAirportTrip, type BookingRequest } from "@/lib/booking/types";
import { validateBooking } from "@/lib/booking/validate";
import type { Vehicle } from "@/lib/data/fleet";
import { fetchDrivingRoute } from "@/lib/geo";
import { languages } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { Choices, Editor, Toggle } from "./editor";
import { Panel } from "./ui";

export type Contact = Pick<BookingRequest, "name" | "phone" | "extraPhone"> & { locale: Locale };
type Draft = BookingRequest & { locale: Locale };

const placesOf = ({ pickup, dropoff }: BookingRequest) => JSON.stringify([pickup, dropoff]);

/** بتتحسب من جديد بس لو مكان اتغير */
async function distanceOf(booking: BookingRequest, before?: BookingRequest): Promise<number | null> {
  if (before && placesOf(before) === placesOf(booking)) return before.distanceKm;
  const { pickup, dropoff } = booking;
  if (!hasCoordinates(pickup) || !hasCoordinates(dropoff)) return null;
  return (await fetchDrivingRoute(pickup, dropoff, AbortSignal.timeout(8000))).km;
}

/** إضافة حجز أو تعديل بياناته، بخانات فورم الموقع. contact: عميل معروف بيحجز تاني */
export function BookingEditor({ record, contact, vehicles }: { record?: StoredBooking; contact?: Contact; vehicles: Vehicle[] }) {
  const t = useTranslations("Booking");
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const [reference] = useState(() => record?.reference ?? newReference());
  const [failures, setFailures] = useState(0);
  const [initial] = useState<Draft>(() =>
    record
      ? { ...emptyBooking, ...record.booking, locale: asLocale(record.locale) }
      : { ...emptyBooking, locale: "ar", ...contact },
  );

  // بعد ما الأخطاء تظهر فعلًا، عشان أول خانة غلط تبقى معروفة
  useEffect(() => {
    if (failures > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failures]);

  const validate = (booking: BookingRequest) =>
    validateBooking(booking, {
      seats: vehicles.find(({ slug }) => slug === booking.vehicle)?.seats,
      contact: record?.source !== "whatsapp",
      now: "",
    });

  return (
    <Editor<Draft>
      initial={initial}
      isNew={!record}
      localized={false}
      savedText="تم الحفظ."
      onSave={async ({ locale, ...draft }) => {
        if (Object.keys(validate(draft)).length > 0) {
          setFailures((count) => count + 1);
          return { error: t("fixErrors") };
        }
        const booking = { ...draft, distanceKm: await distanceOf(draft, record?.booking) };
        return (record ? editBooking : addBooking)(reference, { locale, booking });
      }}
      onSaved={() => router.push(`/admin/bookings/${reference}`)}
    >
      {(value, update) => {
        const errors = Object.fromEntries(
          Object.entries(failures > 0 ? validate(value) : {}).map(([key, error]) => [key, t(`errors.${error}`)]),
        ) as Partial<Record<keyof BookingRequest, string>>;
        const bind = <K extends keyof BookingRequest>(key: K) => ({
          id: key,
          label: t(key as "name"),
          value: value[key],
          error: errors[key],
          onChange: (next: BookingRequest[K]) => update({ [key]: next }),
        });

        return (
          <div ref={formRef} className="grid grid-cols-1 items-start gap-5 2xl:grid-cols-2">
            <TripPanel staff trip={value} update={update} errors={errors}>
              <Toggle label={t("roundTrip")} checked={value.roundTrip} onChange={(roundTrip) => update({ roundTrip })} />
              {value.roundTrip && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <DateField {...bind("returnDate")} variant="panel" placeholder={t("returnDate")} min={value.date} />
                  <TimeField {...bind("returnTime")} variant="panel" placeholder={t("returnTime")} />
                </div>
              )}
              <Field id="vehicle" label={t("vehicle")}>
                <VehicleSelect id="vehicle" vehicles={vehicles} value={value.vehicle} onChange={(vehicle) => update({ vehicle })} />
              </Field>
            </TripPanel>

            <Panel title="العميل">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="sm:col-span-full">
                  <TextField {...bind("name")} />
                </div>
                <TextField {...bind("phone")} type="tel" dir="ltr" placeholder="01xxxxxxxxx" />
                <TextField {...bind("extraPhone")} hint={t("optional")} type="tel" dir="ltr" />
                {(isAirportTrip(value.tripType) || value.flightNumber) && (
                  <div className="sm:col-span-full">
                    <TextField {...bind("flightNumber")} hint={t("optional")} placeholder="MS 777" dir="ltr" />
                  </div>
                )}
                <div className="sm:col-span-full">
                  <TextField {...bind("notes")} label="ملاحظات العميل" hint={t("optional")} multiline />
                </div>
              </div>
              <div className="mt-5">
                <Choices
                  label="لغة العميل"
                  value={value.locale}
                  options={languages.map(({ value: locale, name }) => ({ value: locale, label: name }))}
                  onChange={(locale) => update({ locale })}
                />
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">رسائل واتساب الجاهزة تُكتب بالعربية للعميل العربي، وبالإنجليزية لغيره.</p>
              </div>
            </Panel>
          </div>
        );
      }}
    </Editor>
  );
}
