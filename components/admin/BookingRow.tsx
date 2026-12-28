import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { tripTypeLabels } from "@/lib/admin/labels";
import { cairoDay } from "@/lib/booking/store";
import type { StoredBooking } from "@/lib/booking/stored";
import { formatShortDate, formatTime } from "@/lib/format";
import { StatusBadge } from "./ui";

function dayLabel(date: string) {
  if (date === cairoDay()) return "اليوم";
  if (date === cairoDay(1)) return "غدًا";
  return formatShortDate(date, "ar");
}

/** أول جزئين من عنوان الخريطة كفاية في القايمة */
const shortPlace = (address: string | undefined) => address?.split(/[,،]/).slice(0, 2).join("،") ?? "";

export function BookingRow({ record }: { record: StoredBooking }) {
  const { reference, booking, status, source, price, vehicleName } = record;
  return (
    <li>
      <Link
        href={`/admin/bookings/${reference}`}
        className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1.5 px-4 py-3.5 transition-colors hover:bg-muted/60 md:grid-cols-[7rem_minmax(0,1fr)_minmax(0,1.6fr)_9rem] md:px-5"
      >
        <span className="max-md:order-3 max-md:col-span-2 max-md:flex max-md:gap-2 max-md:text-sm">
          <span className="block font-semibold">{dayLabel(booking.date)}</span>
          <span className="block text-sm text-muted-foreground">{formatTime(booking.time, "ar")}</span>
        </span>
        <span className="min-w-0 max-md:order-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold">{booking.name || "طلب من واتساب"}</span>
            {source === "whatsapp" && <FaWhatsapp aria-label="عن طريق واتساب" className="h-4 w-4 shrink-0 text-success" />}
          </span>
          <span dir="ltr" className="block truncate text-sm text-muted-foreground rtl:text-right">
            {booking.phone || reference}
          </span>
        </span>
        <span className="min-w-0 text-sm max-md:order-4 max-md:col-span-2">
          <span className="flex items-center gap-2">
            <span className="truncate">{shortPlace(booking.pickup?.address)}</span>
            <ArrowLeft aria-label="إلى" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{shortPlace(booking.dropoff?.address)}</span>
          </span>
          <span className="block truncate text-muted-foreground">
            {tripTypeLabels[booking.tripType]} · {vehicleName || "أي سيارة مناسبة"}
          </span>
        </span>
        <span className="flex flex-col items-end gap-1 max-md:order-2">
          <StatusBadge status={status} />
          {price !== null && <span className="text-xs font-semibold text-muted-foreground">{price.toLocaleString("en-US")} جنيه</span>}
        </span>
      </Link>
    </li>
  );
}

export function BookingList({ records }: { records: StoredBooking[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {records.map((record) => (
        <BookingRow key={record.reference} record={record} />
      ))}
    </ul>
  );
}
