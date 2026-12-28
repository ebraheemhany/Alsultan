import { useLocale, useTranslations } from "next-intl";
import { CarFront, Undo2, UserRound } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { offerText, type AccountTrip, type Offer } from "@/lib/account/types";
import type { BookingStatus } from "@/lib/booking/stored";
import { formatDate, formatTime } from "@/lib/format";
import { useSite } from "@/lib/site";

/** فوق رأس التذكرة الغامق في المظهرين، فالألوان ثابتة */
const statusColors: Record<BookingStatus, string> = {
  new: "bg-gold text-night",
  quoted: "bg-gold text-night",
  confirmed: "bg-[#d9f5e2] text-[#14532d]",
  completed: "bg-white/15 text-white",
  cancelled: "bg-[#ffe3df] text-[#8f1d14]",
};

export function Trips({ trips }: { trips: AccountTrip[] }) {
  return (
    <ul className="space-y-4">
      {trips.map((trip) => (
        <Trip key={trip.reference} {...trip} />
      ))}
    </ul>
  );
}

/** الحجز على شكل تذكرة، زي BookingSummary */
function Trip({ reference, status, tripType, date, time, returnAt, pickup, dropoff, vehicle, price, driver }: AccountTrip) {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const locale = useLocale();
  const { whatsappUrl } = useSite();
  return (
    <li className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-night px-5 py-4 text-white sm:px-6">
        <p>
          <span className="block font-heading text-xl leading-snug font-semibold text-gold">{formatTime(time, locale)}</span>
          <span className="block text-sm text-white/85">{formatDate(date, locale)}</span>
        </p>
        <span className={`flex min-h-8 items-center rounded-full px-3.5 text-sm font-semibold ${statusColors[status]}`}>
          {t(`status.${status}`)}
        </span>
      </div>
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <ol className="space-y-3">
          {[
            { label: tBooking("pickup"), address: pickup },
            { label: tBooking("dropoff"), address: dropoff },
          ].map(({ label, address }, index) => (
            <li key={label} className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-night">
                {"AB"[index]}
              </span>
              <span className="min-w-0 pt-0.5 wrap-break-word">
                <span className="sr-only">{label}: </span>
                <span className="line-clamp-2 font-semibold">{address}</span>
              </span>
            </li>
          ))}
        </ol>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2.5">
            <CarFront className="h-4 w-4 shrink-0 text-brand" />
            <span>
              {tBooking(`types.${tripType}`)} · <bdi>{vehicle || tBooking("anyVehicle")}</bdi>
            </span>
          </li>
          {returnAt && (
            <li className="flex items-center gap-2.5">
              <Undo2 className="h-4 w-4 shrink-0 text-brand" />
              <span>
                {tBooking("return")}: {formatDate(returnAt.date, locale)} · {formatTime(returnAt.time, locale)}
              </span>
            </li>
          )}
          {driver && (
            <li className="flex items-start gap-2.5">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>
                {t("driver")}: <bdi className="font-semibold text-foreground">{driver}</bdi>
              </span>
            </li>
          )}
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-dashed border-border pt-4">
          <div>
            {price !== null && (
              <p className="mb-1">
                <span className="text-sm text-muted-foreground">{t("price")}: </span>
                <span className="text-lg font-bold">
                  {new Intl.NumberFormat(`${locale}-u-nu-latn`, { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(price)}
                </span>
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              {tBooking("reference")}:{" "}
              <span dir="ltr" className="font-semibold tracking-wide text-foreground select-all">
                {reference}
              </span>
            </p>
          </div>
          <a
            href={whatsappUrl(t("askMessage", { reference }))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-10 items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <FaWhatsapp className="h-4 w-4 shrink-0" />
            {t("ask")}
          </a>
        </div>
      </div>
    </li>
  );
}

export function Offers({ offers }: { offers: Offer[] }) {
  const t = useTranslations("Account");
  const locale = useLocale();
  const { whatsappUrl } = useSite();
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {offers.map(({ id, customer, title, text, expiresOn }) => {
        const name = offerText(title, locale);
        const details = offerText(text, locale);
        return (
          <li key={id} className="flex flex-col rounded-3xl bg-linear-to-br from-night to-[#14606d] p-5 text-white last:odd:sm:col-span-2 sm:p-6">
            {(customer || expiresOn) && (
              <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
                {customer && <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-night">{t("offerPersonal")}</span>}
                {expiresOn && t("offerUntil", { date: formatDate(expiresOn, locale) })}
              </p>
            )}
            <h3 className="text-2xl leading-snug wrap-break-word text-gold">
              <bdi>{name}</bdi>
            </h3>
            {details && <p className="mt-2 leading-relaxed wrap-break-word whitespace-pre-line text-white/90"><bdi>{details}</bdi></p>}
            <div className="mt-auto pt-5">
              <a
                href={whatsappUrl(t("offerMessage", { title: name }))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 w-fit items-center gap-2.5 rounded-full bg-gold px-6 font-semibold text-night transition-opacity hover:opacity-90"
              >
                <FaWhatsapp className="h-5 w-5 shrink-0" />
                {t("offerUse")}
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
