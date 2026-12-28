import messages from "@/i18n/messages/ar.json";
import type { BookingPeriod } from "@/lib/booking/store";
import type { BookingSource, BookingStatus } from "@/lib/booking/stored";
import type { VehicleGroup } from "@/lib/data/fleet";

export const statusLabels: Record<BookingStatus, string> = {
  new: "جديد",
  quoted: "تم إرسال السعر",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
};
export const periodLabels: Record<BookingPeriod, string> = {
  today: "رحلات اليوم",
  tomorrow: "رحلات الغد",
  week: "خلال 7 أيام",
  upcoming: "كل القادمة",
  past: "رحلات سابقة",
};
export const sourceLabels: Record<BookingSource, string> = {
  site: "نموذج الموقع",
  whatsapp: "زر واتساب",
  admin: "لوحة التحكم",
};
export const tripTypeLabels = messages.Booking.types;
export const groupLabels: Record<VehicleGroup, string> = messages.Fleet.groups;

const plural = new Intl.PluralRules("ar");
/** 1 ← "طلب واحد"، 2 ← "طلبان"، 5 ← "5 طلبات"، 12 ← "12 طلبًا" */
export function requestCount(count: number): string {
  if (count === 0) return "بدون طلبات";
  if (count === 1) return "طلب واحد";
  if (count === 2) return "طلبان";
  const rule = plural.select(count);
  return `${count} ${rule === "few" ? "طلبات" : rule === "many" ? "طلبًا" : "طلب"}`;
}
