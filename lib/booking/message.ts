import { hasLocale } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { airportPoints } from "@/lib/data/airports";
import { formatDate, formatTime } from "@/lib/format";
import { hasCoordinates, isAirportTrip, TRIP_TYPES, type BookingRequest, type Place } from "./types";
import { latinDigits } from "./validate";

const fields = [
  "messageTitle",
  "reference",
  "tripType",
  "pickup",
  "dropoff",
  "dateTime",
  "return",
  "flightNumber",
  "passengers",
  "luggage",
  "vehicle",
  "anyVehicle",
  "currency",
  "customerLanguage",
  "name",
  "phone",
  "extraPhone",
  "notes",
] as const;
type Field = (typeof fields)[number];

/** مفاتيح النصوص اللي الرسالة محتاجاها من Booking */
export const messageKeys = [...fields, ...TRIP_TYPES.map((type) => `types.${type}` as const)];
export type MessageLabels = Record<(typeof messageKeys)[number], string>;

const messageLocales = ["ar", "en"] as const;
/** الرسالة بتوصل للشركة، فبتتكتب بالعربي أو الإنجليزي بس مهما كانت لغة الموقع */
export const messageLocaleFor = (locale: string) => (hasLocale(messageLocales, locale) ? locale : "en");

/** رسالة الواتساب اللي بتوصل للشركة بكل تفاصيل الطلب */
export function bookingMessage(
  booking: BookingRequest,
  {
    reference,
    labels,
    locale,
    vehicleName,
    currency,
    customerLanguage,
  }: {
    reference: string;
    labels: MessageLabels;
    /** لغة الرسالة من messageLocaleFor */
    locale: Locale;
    vehicleName: string | null;
    currency: string;
    /** بتتكتب لو العميل بيتصفح بلغة غير لغة الرسالة */
    customerLanguage: string | null;
  },
): string {
  const when = (date: string, time: string) => `${formatDate(date, locale)} - ${formatTime(time, locale)}`;
  const place = (value: Place | null) => {
    if (!value || !hasCoordinates(value)) return value?.address ?? "";
    const airport = airportPoints(locale).find(({ lat, lng }) => lat === value.lat && lng === value.lng);
    return `${airport?.address ?? value.address}\nhttps://maps.google.com/?q=${value.lat},${value.lng}`;
  };

  const lines: [Field, string | number | null][] = [
    ["reference", reference],
    ["tripType", labels[`types.${booking.tripType}`]],
    ["pickup", place(booking.pickup)],
    ["dropoff", place(booking.dropoff)],
    ["dateTime", when(booking.date, booking.time)],
    ["return", booking.roundTrip ? when(booking.returnDate, booking.returnTime) : null],
    ["flightNumber", isAirportTrip(booking.tripType) ? booking.flightNumber.trim() : null],
    ["passengers", booking.passengers],
    ["luggage", booking.luggage],
    ["vehicle", vehicleName ?? labels.anyVehicle],
    ["currency", currency === "EGP" ? null : currency],
    ["customerLanguage", customerLanguage],
    ["name", booking.name.trim()],
    ["phone", latinDigits(booking.phone.trim())],
    ["extraPhone", latinDigits(booking.extraPhone.trim())],
    ["notes", booking.notes.trim()],
  ];

  return [
    labels.messageTitle,
    "",
    ...lines
      .filter(([, value]) => value !== null && value !== "")
      .map(([key, value]) => `*${labels[key]}:* ${value}`),
  ].join("\n");
}
