import type { StoredBooking } from "@/lib/booking/stored";
import { formatShortDate, formatTime } from "@/lib/format";
import { languageOf } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { tripTypeLabels } from "./labels";

type Version = Pick<StoredBooking, "booking" | "locale" | "vehicleName">;

const when = (date: string, time: string) => `${formatShortDate(date, "ar")} ${formatTime(time, "ar")}`;

const describe = ({ booking, locale, vehicleName }: Version): [label: string, value: string][] => [
  ["نوع الرحلة", tripTypeLabels[booking.tripType]],
  ["من", booking.pickup?.address ?? ""],
  ["إلى", booking.dropoff?.address ?? ""],
  ["الموعد", when(booking.date, booking.time)],
  ["العودة", booking.roundTrip ? when(booking.returnDate, booking.returnTime) : ""],
  ["السيارة", vehicleName || "أي سيارة مناسبة"],
  ["الركاب", String(booking.passengers)],
  ["الشنط", String(booking.luggage)],
  ["رقم الطائرة", booking.flightNumber],
  ["الاسم", booking.name],
  ["الهاتف", booking.phone],
  ["هاتف إضافي", booking.extraPhone],
  ["لغة العميل", languageOf(asLocale(locale)).name],
];

/** اللي اتغير في بيانات الحجز، سطر لكل خانة في سجل التغييرات. فاضية لو مفيش أي فرق */
export function bookingChanges(before: Version, after: Version): string[] {
  const old = describe(before);
  const changes = describe(after).flatMap(([label, value], index) => {
    const previous = old[index][1];
    return value === previous ? [] : [`${label}: ${previous || "بدون"} ← ${value || "بدون"}`];
  });
  if (before.booking.notes !== after.booking.notes) changes.push("تعديل ملاحظات العميل");
  // نفس العنوان بس مكانه على الخريطة اتغير
  if (changes.length === 0 && JSON.stringify(places(before)) !== JSON.stringify(places(after))) return ["تعديل المكان على الخريطة"];
  return changes;
}

const places = ({ booking: { pickup, dropoff } }: Version) =>
  [pickup, dropoff].map((place) => [place?.lat ?? null, place?.lng ?? null]);
