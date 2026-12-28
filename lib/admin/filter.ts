import { BOOKING_PERIODS, type BookingFilter } from "@/lib/booking/store";
import { isBookingStatus } from "@/lib/booking/stored";

export type SearchParams = Record<string, string | string[] | undefined>;

/** فلاتر صفحة الحجوزات من الرابط: ?status=new&period=today&q=محمد */
export function readFilter({ status, period, q }: SearchParams): BookingFilter {
  return {
    status: isBookingStatus(status) ? status : undefined,
    period: BOOKING_PERIODS.find((item) => item === period),
    search: typeof q === "string" && q.trim() ? q.trim().slice(0, 100) : undefined,
  };
}

export function filterQuery({ status, period, search }: BookingFilter, page = 1): string {
  const query = new URLSearchParams(
    Object.entries({ status, period, q: search, page: page > 1 ? String(page) : undefined }).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  ).toString();
  return query ? `?${query}` : "";
}
