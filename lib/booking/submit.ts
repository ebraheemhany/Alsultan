import type { BookingSubmission } from "./stored";

/** بيسجل الحجز على السيرفر. true بس لو اتسجل فعلًا */
export async function postBooking(submission: BookingSubmission): Promise<boolean> {
  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
      // عشان يكمل حتى لو العميل انتقل لتطبيق واتساب
      keepalive: true,
      signal: AbortSignal.timeout(15000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
