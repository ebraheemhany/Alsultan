import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Clock, Luggage, MapPin, Undo2, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { BookingRequest } from "@/lib/booking/types";
import type { Vehicle } from "@/lib/data/fleet";
import { formatShortDate, formatTime } from "@/lib/format";
import { asLocale } from "@/lib/seo";

/** تذكرة الرحلة في صفحة إتمام الحجز. children: السعر وزراير الإرسال تحت خط القطع */
export function BookingSummary({
  booking,
  vehicle,
  children,
}: {
  booking: BookingRequest;
  vehicle: Vehicle | null;
  children: React.ReactNode;
}) {
  const t = useTranslations("Booking");
  const locale = asLocale(useLocale());
  const facts = [
    { icon: CalendarDays, text: formatShortDate(booking.date, locale) },
    { icon: Clock, text: formatTime(booking.time, locale) },
    { icon: Users, text: t("passengersSummary", { passengers: booking.passengers, luggage: 0 }) },
    { icon: Luggage, text: `${t("luggage")}: ${booking.luggage}` },
    ...(booking.distanceKm === null ? [] : [{ icon: MapPin, text: t("km", { km: booking.distanceKm }) }]),
  ];
  return (
    <aside
      aria-label={t("summary")}
      className="relative overflow-hidden rounded-3xl bg-night p-5 text-white sm:p-6 dark:bg-card"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0 text-2xl leading-snug">
          <bdi>{vehicle?.name[locale] ?? t("anyVehicle")}</bdi>
        </h2>
        <Link href="/booking" className="-m-2 shrink-0 p-2 font-semibold text-gold hover:underline">
          {t("editTrip")}
        </Link>
      </div>
      <p className="mt-1 text-white/75">{t(`types.${booking.tripType}`)}</p>

      <ol className="mt-5 space-y-4">
        {[booking.pickup, booking.dropoff].map((place, index) => (
          <li key={index} className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-night">
              {"AB"[index]}
            </span>
            <span className="line-clamp-2 min-w-0 pt-0.5 font-semibold wrap-break-word">{place?.address}</span>
          </li>
        ))}
      </ol>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 shrink-0 text-gold" />
            {text}
          </li>
        ))}
        {booking.roundTrip && (
          <li className="col-span-full flex items-center gap-2.5">
            <Undo2 className="h-4 w-4 shrink-0 text-gold" />
            <span>
              {t("return")}: {formatShortDate(booking.returnDate, locale)}
              {" · "}
              {formatTime(booking.returnTime, locale)}
            </span>
          </li>
        )}
      </ul>

      <div aria-hidden="true" className="relative my-6 border-t-2 border-dashed border-gold/50">
        <span className="absolute -start-8 -top-3 h-6 w-6 rounded-full bg-background sm:-start-9" />
        <span className="absolute -end-8 -top-3 h-6 w-6 rounded-full bg-background sm:-end-9" />
      </div>
      {children}
    </aside>
  );
}
