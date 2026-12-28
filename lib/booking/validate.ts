import type { BookingRequest } from "./types";

/** الأرقام العربية (٠-٩) بتتحول لإنجليزية، عشان الرقم يشتغل في الاتصال وواتساب */
export const latinDigits = (value: string) =>
  value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

/** يسيب الأرقام بس */
export const toDigits = (value: string) => latinDigits(value).replace(/\D/g, "");

export type BookingError =
  | "required"
  | "phone"
  | "past"
  | "returnBeforeTrip"
  | "tooManyPassengers";
export type BookingErrors = Partial<Record<keyof BookingRequest, BookingError>>;

export const isPhone = (value: string) => {
  const { length } = toDigits(value);
  return length >= 8 && length <= 15;
};

/** "YYYY-MM-DD HH:mm" في القاهرة، مهما كان توقيت جهاز العميل */
export function cairoNow(now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
}

/** المواعيد نصوص بنفس الترتيب، فالمقارنة بينهم مقارنة نصوص عادية */
export function validateBooking(
  booking: BookingRequest,
  {
    seats,
    contact = true,
    now = cairoNow(),
  }: {
    seats?: number | null;
    /** false = الرحلة بس، من غير بيانات العميل */
    contact?: boolean;
    now?: string;
  } = {},
): BookingErrors {
  const errors: BookingErrors = {};
  const start = `${booking.date} ${booking.time}`;

  if (!booking.pickup) errors.pickup = "required";
  if (!booking.dropoff) errors.dropoff = "required";
  if (!booking.date) errors.date = "required";
  if (!booking.time) errors.time = "required";
  if (booking.date && booking.time && start <= now) errors.time = "past";

  if (booking.roundTrip) {
    if (!booking.returnDate) errors.returnDate = "required";
    if (!booking.returnTime) errors.returnTime = "required";
    if (
      booking.returnDate &&
      booking.returnTime &&
      `${booking.returnDate} ${booking.returnTime}` <= start
    ) {
      errors.returnTime = "returnBeforeTrip";
    }
  }

  if (seats && booking.passengers > seats) {
    errors.passengers = "tooManyPassengers";
  }
  if (contact && !booking.name.trim()) errors.name = "required";
  if (contact && !booking.phone.trim()) errors.phone = "required";
  else if (booking.phone.trim() && !isPhone(booking.phone)) errors.phone = "phone";
  if (booking.extraPhone.trim() && !isPhone(booking.extraPhone)) {
    errors.extraPhone = "phone";
  }
  return errors;
}
