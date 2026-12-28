import messages from "@/i18n/messages/ar.json";
import type { BookingPeriod } from "@/lib/booking/store";
import type { BookingStatus } from "@/lib/booking/stored";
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
export const tripTypeLabels = messages.Booking.types;
export const groupLabels: Record<VehicleGroup, string> = messages.Fleet.groups;
