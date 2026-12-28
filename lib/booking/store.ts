import "server-only";
import type { InValue, Row } from "@libsql/client";
import { batch, rows, run } from "@/lib/db";
import { toDateKey, fromDateKey } from "@/lib/format";
import {
  BOOKING_STATUSES,
  type BookingEvent,
  type BookingFollowUp,
  type BookingStatus,
  type BookingSubmission,
  type StoredBooking,
} from "./stored";
import { cairoNow, toDigits } from "./validate";

/** مكان تخزين الحجوزات الوحيد: الموقع بيكتب فيه والداشبورد بتقرا منه */

const searchText = ({ reference, booking }: BookingSubmission) =>
  [
    reference,
    booking.name,
    booking.phone,
    toDigits(booking.phone),
    toDigits(booking.extraPhone),
    booking.pickup?.address,
    booking.dropoff?.address,
    booking.flightNumber,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

/** بترجع false لو رقم الحجز متسجل قبل كده لطلب مختلف */
export async function saveBooking(submission: BookingSubmission, vehicleName: string): Promise<boolean> {
  const { reference, booking } = submission;
  const now = new Date().toISOString();
  const data = JSON.stringify(submission);
  const added = await run(
    `INSERT INTO bookings (reference, created_at, updated_at, status, trip_at, search, vehicle_name, data)
     VALUES (?, ?, ?, 'new', ?, ?, ?, ?) ON CONFLICT (reference) DO NOTHING`,
    [reference, now, now, `${booking.date} ${booking.time}`, searchText(submission), vehicleName, data],
  );
  if (added > 0) return true;
  const [saved] = await rows("SELECT data FROM bookings WHERE reference = ?", [reference]);
  const existing = JSON.parse(String(saved.data)) as BookingSubmission;
  return JSON.stringify(existing.booking) === JSON.stringify(booking);
}

const toBooking = (row: Row): StoredBooking => ({
  ...(JSON.parse(String(row.data)) as BookingSubmission),
  createdAt: String(row.created_at),
  status: row.status as BookingStatus,
  vehicleName: String(row.vehicle_name),
  price: row.price === null ? null : Number(row.price),
  driver: String(row.driver),
  note: String(row.note),
});

export const BOOKING_PERIODS = ["today", "tomorrow", "week", "upcoming", "past"] as const;
export type BookingPeriod = (typeof BOOKING_PERIODS)[number];

export interface BookingFilter {
  status?: BookingStatus;
  period?: BookingPeriod;
  search?: string;
}

/** تاريخ بعد كام يوم من النهارده في القاهرة */
export function cairoDay(offset = 0): string {
  const date = fromDateKey(cairoNow().slice(0, 10));
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

function where({ status, period, search }: BookingFilter): { sql: string; args: InValue[] } {
  const parts: string[] = [];
  const args: InValue[] = [];
  const add = (sql: string, ...values: InValue[]) => {
    parts.push(sql);
    args.push(...values);
  };
  if (status) add("status = ?", status);
  if (period === "today") add("trip_at LIKE ?", `${cairoDay()}%`);
  if (period === "tomorrow") add("trip_at LIKE ?", `${cairoDay(1)}%`);
  if (period === "week") add("trip_at >= ? AND trip_at < ?", cairoDay(), cairoDay(7));
  if (period === "upcoming") add("trip_at >= ?", cairoNow());
  if (period === "past") add("trip_at < ?", cairoNow());
  for (const word of (search ?? "").toLowerCase().split(/\s+/).filter(Boolean)) {
    add("instr(search, ?) > 0", toDigits(word) && !/[a-z]/.test(word) ? toDigits(word) : word);
  }
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", args };
}

/** الرحلات القادمة بالأقرب، وأي عرض تاني بالأحدث تسجيلًا */
const order = ({ period }: BookingFilter) => (period && period !== "past" ? "trip_at ASC" : "created_at DESC");

export async function listBookings(filter: BookingFilter, limit: number, offset = 0): Promise<StoredBooking[]> {
  const { sql, args } = where(filter);
  return (
    await rows(`SELECT * FROM bookings ${sql} ORDER BY ${order(filter)} LIMIT ? OFFSET ?`, [...args, limit, offset])
  ).map(toBooking);
}

/** عدد الحجوزات في كل حالة مع باقي الفلاتر */
export async function countBookings(filter: Omit<BookingFilter, "status"> = {}) {
  const { sql, args } = where(filter);
  const counts = Object.fromEntries(BOOKING_STATUSES.map((status) => [status, 0])) as Record<BookingStatus, number>;
  for (const row of await rows(`SELECT status, COUNT(*) AS total FROM bookings ${sql} GROUP BY status`, args)) {
    counts[row.status as BookingStatus] = Number(row.total);
  }
  return counts;
}

/** رحلات من يوم لحد يوم، من غير الملغي */
export async function listTrips(from: string, to: string): Promise<StoredBooking[]> {
  return (
    await rows("SELECT * FROM bookings WHERE trip_at >= ? AND trip_at < ? AND status <> 'cancelled' ORDER BY trip_at", [
      from,
      to,
    ])
  ).map(toBooking);
}

/** حجوزات مؤكدة معادها عدى ولسه ماتقفلتش */
export async function listUnclosed(): Promise<StoredBooking[]> {
  return (
    await rows("SELECT * FROM bookings WHERE status = 'confirmed' AND trip_at < ? ORDER BY trip_at LIMIT 20", [
      cairoNow(),
    ])
  ).map(toBooking);
}

export async function getBooking(reference: string): Promise<StoredBooking | null> {
  const [row] = await rows("SELECT * FROM bookings WHERE reference = ?", [reference]);
  return row ? toBooking(row) : null;
}

export async function getBookingEvents(reference: string): Promise<BookingEvent[]> {
  return (await rows("SELECT at, author, text FROM booking_events WHERE reference = ? ORDER BY id DESC", [reference])).map(
    ({ at, author, text }) => ({ at: String(at), author: String(author), text: String(text) }),
  );
}

export async function updateBooking(
  reference: string,
  { status, price, driver, note }: BookingFollowUp,
  author: string,
  changes: string[],
): Promise<void> {
  const now = new Date().toISOString();
  await batch([
    {
      sql: "UPDATE bookings SET status = ?, price = ?, driver = ?, note = ?, updated_at = ? WHERE reference = ?",
      args: [status, price, driver, note, now, reference],
    },
    ...changes.map((text) => ({
      sql: "INSERT INTO booking_events (reference, at, author, text) VALUES (?, ?, ?, ?)",
      args: [reference, now, author, text],
    })),
  ]);
}

export async function deleteBooking(reference: string): Promise<void> {
  await batch([
    { sql: "DELETE FROM booking_events WHERE reference = ?", args: [reference] },
    { sql: "DELETE FROM bookings WHERE reference = ?", args: [reference] },
  ]);
}
