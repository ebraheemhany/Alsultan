import type { BookingRequest } from "./types";

/** المسموح بيه من الموقع. admin للحجز اللي الشركة ضافته من الداشبورد */
export const BOOKING_SOURCES = ["site", "whatsapp"] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number] | "admin";

/** اللي المتصفح بيبعته لـ /api/bookings */
export interface BookingSubmission {
  reference: string;
  source: BookingSource;
  /** لغة الموقع والعملة اللي العميل كان مختارهم */
  locale: string;
  currency: string;
  booking: BookingRequest;
}

/** المراحل بترتيب الشغل: طلب جديد، اتبعت له السعر، اتأكد، الرحلة خلصت، أو اتلغى */
export const BOOKING_STATUSES = ["new", "quoted", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
/** لسه محتاجة شغل من الشركة */
export const isOpen = (status: BookingStatus) => status !== "completed" && status !== "cancelled";
export const isBookingStatus = (value: unknown): value is BookingStatus =>
  BOOKING_STATUSES.includes(value as BookingStatus);

/** اللي الشركة بتكتبه على الحجز من الداشبورد */
export interface BookingFollowUp {
  status: BookingStatus;
  /** السعر المتفق عليه بالجنيه */
  price: number | null;
  driver: string;
  note: string;
}

/** الحجز زي ما الداشبورد بتعرضه */
export interface StoredBooking extends BookingSubmission, BookingFollowUp {
  createdAt: string;
  /** آخر خطوة من الشركة على الحجز */
  updatedAt: string;
  /** اسم العربية وقت الحجز، عشان يفضل معروف لو اتحذفت من الأسطول */
  vehicleName: string;
  /** رقم العميل بصيغة واتساب، أو "" لو ماكتبش رقمه */
  customer: string;
}

/** سطر العميل في صفحة العملاء */
export interface CustomerSummary {
  customer: string;
  name: string;
  /** آخر طلب، أو وقت فتح الحساب لو لسه ماطلبش */
  lastSeen: string;
  total: number;
  open: number;
  completed: number;
  /** مجموع أسعار الرحلات المكتملة بالجنيه */
  paid: number;
  /** عنده حساب في الموقع */
  registered: boolean;
}

export interface BookingEvent {
  at: string;
  author: string;
  text: string;
}
export interface CustomerEvent extends BookingEvent {
  reference: string;
}

// من غير الحروف والأرقام اللي بتتلخبط في القراءة (0 O 1 I)
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const pattern = /^SL-[2-9A-HJ-NP-Z]{8}$/;

/**
 * رقم الحجز بيتعمل في المتصفح عشان يدخل في رسالة الواتساب فورًا،
 * ولو العميل ضغط إرسال مرتين بنفس الرقم مايتسجلش حجزين.
 */
export const newReference = () =>
  `SL-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => alphabet[byte % 32]).join("")}`;
export const isReference = (value: unknown): value is string =>
  typeof value === "string" && pattern.test(value);
