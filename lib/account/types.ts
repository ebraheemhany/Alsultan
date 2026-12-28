import type { BookingStatus } from "@/lib/booking/stored";
import type { TripType } from "@/lib/booking/types";

/** اللي العميل بيكتبه عن نفسه في صفحة حسابه */
export interface Profile {
  name: string;
  extraPhone: string;
  email: string;
  address: string;
  /** كرسي أطفال، عربية معينة.. */
  preferences: string;
}

/** العنوان والتفاصيل بالعربي، وبالإنجليزي لباقي اللغات. الإنجليزي الفاضي بيظهر مكانه العربي */
export interface OfferContent {
  title: { ar: string; en: string };
  text: { ar: string; en: string };
}

export interface Offer extends OfferContent {
  id: number;
  /** رقم العميل، أو "" لكل العملاء */
  customer: string;
  /** آخر يوم YYYY-MM-DD، أو "" من غير نهاية */
  expiresOn: string;
  author: string;
}

export const offerText = (text: OfferContent["title"], locale: string) => (locale === "ar" ? text.ar : text.en || text.ar);

/** الحجز زي ما العميل بيشوفه، من غير ملاحظات الشركة وسجلها */
export interface AccountTrip {
  reference: string;
  status: BookingStatus;
  tripType: TripType;
  date: string;
  time: string;
  /** موعد العودة، أو null لو ذهاب بس */
  returnAt: { date: string; time: string } | null;
  pickup: string;
  dropoff: string;
  vehicle: string;
  /** بيظهروا بعد ما الشركة تبعتهم للعميل بس */
  price: number | null;
  driver: string;
}

export const MIN_PASSWORD = 8;

/** أسماء رسايل الخطأ في Account.errors */
export type AccountError =
  | "name"
  | "phone"
  | "email"
  | "password"
  | "wrong"
  | "exists"
  | "tooMany"
  | "reference"
  | "current"
  | "expired"
  | "unavailable";
export interface AccountResult {
  error?: AccountError;
}
