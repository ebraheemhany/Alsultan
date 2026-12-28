import type { StoredBooking } from "@/lib/booking/stored";
import { toDigits } from "@/lib/booking/validate";
import { formatDate, formatTime } from "@/lib/format";

/** رقم العميل بصيغة واتساب. الرقم المصري المحلي 01xxxxxxxxx بيتحول لـ 201xxxxxxxxx */
export function whatsappNumber(phone: string): string {
  const digits = toDigits(phone).replace(/^00/, "");
  return /^01\d{9}$/.test(digits) ? `2${digits}` : digits;
}

export type CustomerMessage = "hello" | "price" | "confirm";

/** رسالة جاهزة للعميل: عربي لو كان بيتصفح بالعربي، وإنجليزي لأي لغة تانية */
export function customerMessage(kind: CustomerMessage, record: StoredBooking, price: number | null, driver: string): string {
  const { booking, reference, locale } = record;
  const arabic = locale === "ar";
  const language = arabic ? "ar" : "en";
  const when = `${formatDate(booking.date, language)} - ${formatTime(booking.time, language)}`;
  const amount = price === null ? "" : price.toLocaleString("en-US");
  const route = [
    [arabic ? "من" : "From", booking.pickup?.address],
    [arabic ? "إلى" : "To", booking.dropoff?.address],
    [arabic ? "الموعد" : "Date", when],
    [arabic ? "السيارة" : "Car", arabic ? record.vehicleName : ""],
    [arabic ? "السعر" : "Price", amount && (arabic ? `${amount} جنيه` : `${amount} EGP`)],
    [arabic ? "السائق" : "Driver", kind === "confirm" ? driver : ""],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);

  const hello = arabic
    ? `مرحبًا ${booking.name}، معك السلطان ليموزين بخصوص حجزك رقم ${reference}.`
    : `Hello ${booking.name}, this is Al Sultan Limousine about your booking ${reference}.`;
  if (kind === "hello") return hello;
  const ending = {
    price: arabic ? "هل نؤكد الحجز؟" : "Shall we confirm the booking?",
    confirm: arabic ? "تم تأكيد حجزك. نتمنى لك رحلة سعيدة." : "Your booking is confirmed. Have a pleasant trip.",
  }[kind];
  return [hello, "", ...route, "", ending].join("\n");
}
