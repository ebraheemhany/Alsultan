import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa6";
import { carFor } from "@/lib/admin/cars";
import { tripTypeLabels } from "@/lib/admin/labels";
import { shortPlace } from "@/lib/admin/place";
import { sinceIso } from "@/lib/admin/time";
import { cairoDay } from "@/lib/booking/store";
import { isOpen, type StoredBooking } from "@/lib/booking/stored";
import { tripAt, tripsOf } from "@/lib/booking/trips";
import { cairoNow } from "@/lib/booking/validate";
import { formatShortDate, formatTime } from "@/lib/format";
import { CarImage } from "./Scene";
import { StatusBadge } from "./ui";

export function dayLabel(date: string) {
  if (date === cairoDay()) return "اليوم";
  if (date === cairoDay(1)) return "غدًا";
  const year = date.slice(0, 4);
  // سجل العميل بيرجع لسنين فاتت
  return `${formatShortDate(date, "ar")}${year < cairoDay().slice(0, 4) ? ` ${year}` : ""}`;
}

/**
 * الحجز على شكل تذكرة: الموعد على الكعب، والعربية على الطريق بين المكانين.
 * from: بداية الفترة المعروضة. لو الذهاب قبلها، فالتذكرة بتبقى لرحلة العودة.
 */
export async function Ticket({ record, from = "" }: { record: StoredBooking; from?: string }) {
  const { reference, booking, status, source, price, vehicleName, createdAt, updatedAt } = record;
  const closed = !isOpen(status);
  const trips = tripsOf(record);
  const trip = trips.find((item) => tripAt(item) >= from) ?? trips[0];
  const other = trips.find((item) => item !== trip);
  const expired = !closed && trips.every((item) => tripAt(item) < cairoNow());
  const [clock, period] = formatTime(trip.time, "ar").split(/\s/);
  return (
    <li>
      <Link
        href={`/admin/bookings/${reference}`}
        className={`group flex rounded-2xl bg-card shadow-[0_1px_2px_#0a2a3314,0_6px_20px_-8px_#0a2a3326] ring-1 ring-border transition duration-200 hover:-translate-y-0.5 hover:ring-gold dark:shadow-none ${
          closed ? "opacity-70 hover:opacity-100" : ""
        }`}
      >
        <span
          className={`relative flex w-24 shrink-0 flex-col items-center justify-center rounded-s-2xl px-2 py-4 text-center md:w-32 ${
            closed ? "bg-muted text-muted-foreground" : "bg-night text-white dark:bg-[#051317]"
          }`}
        >
          <span className="text-xs font-medium md:text-sm">{dayLabel(trip.date)}</span>
          <span className={`mt-0.5 font-heading text-2xl leading-tight font-semibold md:text-3xl ${closed ? "" : "text-gold"}`}>
            {clock} <span className="font-sans text-sm font-medium">{period}</span>
          </span>
          {/* خرم التذكرة */}
          <span aria-hidden="true" className="absolute -end-2 -top-2 h-4 w-4 rounded-full bg-background" />
          <span aria-hidden="true" className="absolute -end-2 -bottom-2 h-4 w-4 rounded-full bg-background" />
        </span>
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 border-s-2 border-dashed border-border px-4 py-4 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_7.5rem] md:gap-x-6 md:px-6">
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span dir="auto" className="truncate font-heading text-lg leading-snug font-semibold">{booking.name || "طلب من واتساب"}</span>
              {source === "whatsapp" && <FaWhatsapp aria-label="عن طريق واتساب" className="h-4 w-4 shrink-0 text-success" />}
            </span>
            <span dir="ltr" className="block truncate text-sm text-muted-foreground rtl:text-right">
              {booking.phone || reference}
            </span>
          </span>
          <span className="min-w-0 max-md:order-3 max-md:col-span-2">
            <span className="grid gap-x-3 gap-y-1 text-sm font-medium max-md:grid-cols-[auto_minmax(0,1fr)] md:flex md:items-center md:justify-between">
              <span className="text-muted-foreground md:sr-only">من</span>
              <span dir="auto" className="min-w-0 truncate md:max-w-[38%] rtl:text-right">
                {shortPlace(trip.pickup?.address)}
              </span>
              <span aria-hidden="true" className="relative h-0.5 flex-1 max-md:hidden">
                <span className="road absolute inset-0" />
                <span className="absolute -bottom-1 left-1/2 w-20 -translate-x-1/2 transition-transform duration-500 ease-out group-hover:-translate-x-[65%]">
                  <CarImage car={await carFor(booking)} />
                </span>
              </span>
              <span className="text-muted-foreground md:sr-only">إلى</span>
              <span dir="auto" className="min-w-0 truncate md:max-w-[38%] rtl:text-right">
                {shortPlace(trip.dropoff?.address)}
              </span>
            </span>
            <span className="mt-1.5 block truncate text-xs text-muted-foreground md:text-center">
              {tripTypeLabels[booking.tripType]} · {vehicleName || "أي سيارة مناسبة"}
            </span>
            {other && (
              <span className="mt-0.5 block text-xs font-semibold text-brand md:text-center">
                {trip.returning ? "رحلة العودة. الذهاب" : "العودة"} {dayLabel(other.date)} {formatTime(other.time, "ar")}
              </span>
            )}
          </span>
          <span className="flex flex-col items-end gap-1.5">
            <StatusBadge status={status} />
            <span className="text-end text-xs text-muted-foreground">
              {price !== null && <span className="block font-semibold text-foreground">{price.toLocaleString("en-US")} جنيه</span>}
              {expired ? (
                <span className="font-semibold text-destructive">انتهى موعدها</span>
              ) : status === "new" ? (
                sinceIso(createdAt)
              ) : (
                status === "quoted" && `آخر متابعة ${sinceIso(updatedAt)}`
              )}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

export function TicketList({ records, from }: { records: StoredBooking[]; from?: string }) {
  return (
    <ul className="space-y-3">
      {records.map((record) => (
        <Ticket key={record.reference} record={record} from={from} />
      ))}
    </ul>
  );
}
