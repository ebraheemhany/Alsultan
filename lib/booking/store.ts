import "server-only";
import type { InValue, Row } from "@libsql/client";
import { whatsappNumber } from "@/lib/admin/customer";
import { batch, rows, run } from "@/lib/db";
import { toDateKey, fromDateKey } from "@/lib/format";
import {
  BOOKING_STATUSES,
  type BookingEvent,
  type BookingFollowUp,
  type BookingStatus,
  type BookingSubmission,
  type CustomerEvent,
  type CustomerSummary,
  type StoredBooking,
} from "./stored";
import { tripAt, tripsOf, type Trip } from "./trips";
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

/** بترجع false لو رقم الحجز متسجل قبل كده لطلب مختلف. account: حساب العميل لو كان داخل بيه */
export async function saveBooking(
  submission: BookingSubmission,
  vehicleName: string,
  account: number | null = null,
): Promise<boolean> {
  const { reference, booking } = submission;
  const now = new Date().toISOString();
  const data = JSON.stringify(submission);
  const added = await run(
    `INSERT INTO bookings (reference, created_at, updated_at, status, trip_at, search, vehicle_name, data, customer, account)
     VALUES (?, ?, ?, 'new', ?, ?, ?, ?, ?, ?) ON CONFLICT (reference) DO NOTHING`,
    [
      reference,
      now,
      now,
      `${booking.date} ${booking.time}`,
      searchText(submission),
      vehicleName,
      data,
      whatsappNumber(booking.phone),
      account,
    ],
  );
  if (added > 0) return true;
  const [saved] = await rows("SELECT data FROM bookings WHERE reference = ?", [reference]);
  const existing = JSON.parse(String(saved.data)) as BookingSubmission;
  return JSON.stringify(existing.booking) === JSON.stringify(booking);
}

export const toBooking = (row: Row): StoredBooking => ({
  ...(JSON.parse(String(row.data)) as BookingSubmission),
  createdAt: String(row.created_at),
  updatedAt: String(row.updated_at),
  status: row.status as BookingStatus,
  vehicleName: String(row.vehicle_name),
  price: row.price === null ? null : Number(row.price),
  driver: String(row.driver),
  note: String(row.note),
  customer: String(row.customer),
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

/** بداية الفترة ونهايتها (النهاية مش منها). null لو مفيش فترة، أو للي فات */
export function periodRange(period?: BookingPeriod): [from: string, to: string] | null {
  if (period === "today") return [cairoDay(), cairoDay(1)];
  if (period === "tomorrow") return [cairoDay(1), cairoDay(2)];
  if (period === "week") return [cairoDay(), cairoDay(7)];
  if (period === "upcoming") return [cairoNow(), "9999"];
  return null;
}

// موعد العودة جوه data، و NULL لو الحجز ذهاب بس
const returnAt = `CASE WHEN json_extract(data, '$.booking.roundTrip')
  THEN json_extract(data, '$.booking.returnDate') || ' ' || json_extract(data, '$.booking.returnTime') END`;
const lastTripAt = `COALESCE(${returnAt}, trip_at)`;
/** الذهاب أو العودة في الفترة: بياخد البداية والنهاية مرتين */
const inRange = `((trip_at >= ? AND trip_at < ?) OR (${returnAt} >= ? AND ${returnAt} < ?))`;

function searchWords(search = ""): { word: string; isNumber: boolean }[] {
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const digits = /[a-z]/.test(word) ? "" : toDigits(word);
      return { word: digits || word, isNumber: Boolean(digits) };
    });
}

function where({ status, period, search }: BookingFilter): { sql: string; args: InValue[] } {
  const parts: string[] = [];
  const args: InValue[] = [];
  const add = (sql: string, ...values: InValue[]) => {
    parts.push(sql);
    args.push(...values);
  };
  if (status) add("status = ?", status);
  const range = periodRange(period);
  if (range) add(inRange, ...range, ...range);
  if (period === "past") add(`${lastTripAt} < ?`, cairoNow());
  for (const { word, isNumber } of searchWords(search)) {
    // العميل بيكتب 010 والبحث ممكن يكون بـ 2010+، فالرقم بيتقارن بالصيغتين
    if (isNumber) add("(instr(search, ?) > 0 OR instr(customer, ?) > 0)", word, word);
    else add("instr(search, ?) > 0", word);
  }
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", args };
}

/** الرحلات القادمة بالأقرب (ذهاب أو عودة)، وأي عرض تاني بالأحدث تسجيلًا */
function order({ period }: BookingFilter): { sql: string; args: InValue[] } {
  const range = periodRange(period);
  if (!range) return { sql: "created_at DESC", args: [] };
  return { sql: `CASE WHEN trip_at >= ? THEN trip_at ELSE ${returnAt} END`, args: [range[0]] };
}

export async function listBookings(filter: BookingFilter, limit: number, offset = 0): Promise<StoredBooking[]> {
  const { sql, args } = where(filter);
  const by = order(filter);
  return (
    await rows(`SELECT * FROM bookings ${sql} ORDER BY ${by.sql} LIMIT ? OFFSET ?`, [...args, ...by.args, limit, offset])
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

/** رحلات الذهاب والعودة من يوم لحد يوم بترتيب الموعد، من غير الملغي */
export async function listTrips(from: string, to: string): Promise<Trip[]> {
  return (await rows(`SELECT * FROM bookings WHERE ${inRange} AND status <> 'cancelled'`, [from, to, from, to]))
    .flatMap((row) => tripsOf(toBooking(row)))
    .filter((trip) => tripAt(trip) >= from && tripAt(trip) < to)
    .sort((a, b) => tripAt(a).localeCompare(tripAt(b)));
}

/** الطلبات الجديدة، الأقدم الأول */
export async function listWaiting(limit: number): Promise<StoredBooking[]> {
  return (await rows("SELECT * FROM bookings WHERE status = 'new' ORDER BY created_at LIMIT ?", [limit])).map(toBooking);
}

/**
 * أسعار اتبعتت والعميل ماردش: عدى يوم من آخر خطوة، أو 3 ساعات لو الرحلة خلال يوم.
 * اللي معادها فات بتفضل ظاهرة لحد ما تتقفل.
 */
export async function listQuotesToChase(limit: number): Promise<StoredBooking[]> {
  const hour = 60 * 60_000;
  const now = Date.now();
  return (
    await rows(
      `SELECT * FROM bookings WHERE status = 'quoted'
         AND (updated_at < ? OR (trip_at < ? AND updated_at < ?) OR trip_at < ?)
       ORDER BY trip_at LIMIT ?`,
      [
        new Date(now - 24 * hour).toISOString(),
        cairoNow(new Date(now + 24 * hour)),
        new Date(now - 3 * hour).toISOString(),
        cairoNow(),
        limit,
      ],
    )
  ).map(toBooking);
}

/** حجوزات مؤكدة معادها عدى (ومعاد العودة لو فيه) ولسه ماتقفلتش */
export async function listUnclosed(): Promise<StoredBooking[]> {
  return (
    await rows(`SELECT * FROM bookings WHERE status = 'confirmed' AND ${lastTripAt} < ? ORDER BY trip_at LIMIT 20`, [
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

// ---------- العملاء: كل رقم هاتف عميل، وبياناته من حجوزاته ومن حسابه في الموقع ----------

/** العملاء اللي عندهم حجز أو حساب مطابق للبحث، في جدول مؤقت اسمه people */
function people(search?: string): { sql: string; args: InValue[] } {
  const bookings = where({ search });
  const words = searchWords(search).map(({ word }) => word);
  const accounts = words.length ? `WHERE ${words.map(() => "instr(search, ?) > 0").join(" AND ")}` : "";
  return {
    sql: `WITH people AS (
      SELECT customer FROM bookings ${bookings.sql} UNION SELECT phone FROM accounts ${accounts}
    )`,
    args: [...bookings.args, ...words],
  };
}

export async function countCustomers(search?: string): Promise<number> {
  const { sql, args } = people(search);
  const [{ total }] = await rows(`${sql} SELECT COUNT(*) AS total FROM people WHERE customer <> ''`, args);
  return Number(total);
}

/** الأحدث طلبًا أو تسجيلًا الأول */
export async function listCustomers(search: string | undefined, limit: number, offset = 0): Promise<CustomerSummary[]> {
  const { sql, args } = people(search);
  const list = await rows(
    `${sql}
     SELECT people.customer, COALESCE(MAX(bookings.created_at), accounts.created_at) AS last_seen,
       COUNT(bookings.reference) AS total,
       COUNT(CASE WHEN bookings.status NOT IN ('completed', 'cancelled') THEN 1 END) AS open,
       COUNT(CASE WHEN bookings.status = 'completed' THEN 1 END) AS completed,
       SUM(CASE WHEN bookings.status = 'completed' THEN COALESCE(bookings.price, 0) ELSE 0 END) AS paid,
       accounts.id IS NOT NULL AS registered,
       COALESCE((SELECT json_extract(named.data, '$.booking.name') FROM bookings AS named
        WHERE named.customer = people.customer AND json_extract(named.data, '$.booking.name') <> ''
        ORDER BY named.created_at DESC LIMIT 1), accounts.name) AS name
     FROM people
       LEFT JOIN bookings ON bookings.customer = people.customer
       LEFT JOIN accounts ON accounts.phone = people.customer
     WHERE people.customer <> ''
     GROUP BY people.customer ORDER BY last_seen DESC LIMIT ? OFFSET ?`,
    [...args, limit, offset],
  );
  return list.map((row) => ({
    customer: String(row.customer),
    name: String(row.name ?? ""),
    lastSeen: String(row.last_seen),
    total: Number(row.total),
    open: Number(row.open),
    completed: Number(row.completed),
    paid: Number(row.paid),
    registered: Boolean(row.registered),
  }));
}

/** كل حجوزات العميل، الأحدث تسجيلًا الأول */
export async function getCustomerBookings(customer: string): Promise<StoredBooking[]> {
  if (!customer) return [];
  return (await rows("SELECT * FROM bookings WHERE customer = ? ORDER BY created_at DESC", [customer])).map(toBooking);
}

/** كل اللي الشركة عملته على حجوزات العميل، الأحدث الأول */
export async function getCustomerEvents(customer: string): Promise<CustomerEvent[]> {
  return (
    await rows(
      `SELECT reference, at, author, text FROM booking_events
       WHERE reference IN (SELECT reference FROM bookings WHERE customer = ?) ORDER BY id DESC`,
      [customer],
    )
  ).map(({ reference, at, author, text }) => ({
    reference: String(reference),
    at: String(at),
    author: String(author),
    text: String(text),
  }));
}

export async function countCustomerBookings(customer: string): Promise<number> {
  const [{ total }] = await rows("SELECT COUNT(*) AS total FROM bookings WHERE customer = ?", [customer]);
  return Number(total);
}

const logSteps = (reference: string, at: string, author: string, steps: string[]) =>
  steps.map((text) => ({
    sql: "INSERT INTO booking_events (reference, at, author, text) VALUES (?, ?, ?, ?)",
    args: [reference, at, author, text],
  }));

export async function addBookingEvent(reference: string, author: string, text: string): Promise<void> {
  await batch(logSteps(reference, new Date().toISOString(), author, [text]));
}

/**
 * بيانات الرحلة والعميل بعد تعديلها من الداشبورد. الحالة والسعر والسائق ليهم updateBooking.
 * لو الحجز بقى برقم شخص تاني بيتشال من الحساب القديم، عشان صاحبه مايشوفش رحلة غيره.
 */
export async function rewriteBooking(
  submission: BookingSubmission,
  vehicleName: string,
  author: string,
  changes: string[],
): Promise<void> {
  const { reference, booking } = submission;
  const now = new Date().toISOString();
  const customer = whatsappNumber(booking.phone);
  await batch([
    {
      sql: `UPDATE bookings SET trip_at = ?, search = ?, vehicle_name = ?, data = ?, updated_at = ?,
              account = CASE WHEN customer = ? THEN account
                ELSE (SELECT id FROM accounts WHERE id = bookings.account AND phone = ?) END,
              customer = ?
            WHERE reference = ?`,
      args: [
        `${booking.date} ${booking.time}`,
        searchText(submission),
        vehicleName,
        JSON.stringify(submission),
        now,
        customer,
        customer,
        customer,
        reference,
      ],
    },
    ...logSteps(reference, now, author, changes),
  ]);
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
    ...logSteps(reference, now, author, changes),
  ]);
}

export async function deleteBooking(reference: string): Promise<void> {
  await batch([
    { sql: "DELETE FROM booking_events WHERE reference = ?", args: [reference] },
    { sql: "DELETE FROM bookings WHERE reference = ?", args: [reference] },
  ]);
}
