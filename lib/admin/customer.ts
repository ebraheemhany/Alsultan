import type { StoredBooking } from "@/lib/booking/stored";
import { toDigits } from "@/lib/booking/validate";
import { formatDate, formatTime } from "@/lib/format";

/**
 * رقم العميل بصيغة واتساب، وهو نفسه اللي بيجمع حجوزاته في ملف واحد (عمود customer).
 * الرقم المصري 01xxxxxxxxx بيتحول لـ 201xxxxxxxxx، حتى لو مكتوب بعد كود الدولة بالصفر: +20 010
 */
export function whatsappNumber(phone: string): string {
  const digits = toDigits(phone).replace(/^00/, "");
  return /^(20)?01\d{9}$/.test(digits) ? `2${digits.slice(-11)}` : digits;
}

/** رقم الملف للعرض والاتصال. اللي بيبدأ بصفر رقم محلي من غير كود دولة */
export const customerPhone = (customer: string) => (customer.startsWith("0") ? customer : `+${customer}`);
export const customerHref = (customer: string) => `/admin/customers/${customer}`;

export type CustomerMessage = "hello" | "price" | "remind" | "confirm";

/** رسالة جاهزة للعميل: عربي لو كان بيتصفح بالعربي، وإنجليزي لأي لغة تانية */
export function customerMessage(kind: CustomerMessage, record: StoredBooking, price: number | null, driver: string): string {
  const { booking, reference, locale } = record;
  const arabic = locale === "ar";
  const language = arabic ? "ar" : "en";
  const when = (date: string, time: string) => `${formatDate(date, language)} - ${formatTime(time, language)}`;
  const amount = price === null ? "" : price.toLocaleString("en-US");
  const route = [
    [arabic ? "من" : "From", booking.pickup?.address],
    [arabic ? "إلى" : "To", booking.dropoff?.address],
    [arabic ? "الموعد" : "Date", when(booking.date, booking.time)],
    [arabic ? "العودة" : "Return", booking.roundTrip && when(booking.returnDate, booking.returnTime)],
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
    remind: arabic ? "نذكّرك بعرض السعر. هل نؤكد الحجز؟" : "A quick reminder about our quote. Shall we confirm the booking?",
    confirm: arabic ? "تم تأكيد حجزك. نتمنى لك رحلة سعيدة." : "Your booking is confirmed. Have a pleasant trip.",
  }[kind];
  return [hello, "", ...route, "", ending].join("\n");
}
