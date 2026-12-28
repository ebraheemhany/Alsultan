import "server-only";
import { randomBytes } from "node:crypto";
import type { Row } from "@libsql/client";
import type { Locale } from "@/i18n/routing";
import { fingerprint } from "@/lib/auth/session";
import { cairoDay, toBooking } from "@/lib/booking/store";
import { toDigits } from "@/lib/booking/validate";
import { getFleet } from "@/lib/data/fleet";
import { rows, run } from "@/lib/db";
import { asLocale } from "@/lib/seo";
import type { AccountTrip, Offer, OfferContent, Profile } from "./types";

/** حسابات العملاء في الموقع وعروضهم */

export interface Account extends Profile {
  id: number;
  /** بصيغة واتساب، زي bookings.customer */
  phone: string;
  locale: Locale;
  /**
   * الرقم اتأكد إنه بتاع صاحب الحساب، برابط اتبعت على واتساب الرقم نفسه.
   * أي حد يقدر يسجل بأي رقم، فقبل التأكيد مابيشوفش حجوزات الرقم القديمة ولا عروضه.
   */
  verified: boolean;
  createdAt: string;
}

export const toAccount = (row: Row): Account => ({
  id: Number(row.id),
  phone: String(row.phone),
  name: String(row.name),
  extraPhone: String(row.extra_phone),
  email: String(row.email),
  address: String(row.address),
  preferences: String(row.preferences),
  locale: asLocale(String(row.locale)),
  verified: row.verified_at !== null,
  createdAt: String(row.created_at),
});

const searchText = (phone: string, { name, email, extraPhone }: Pick<Profile, "name" | "email" | "extraPhone">) =>
  [phone, name, email, toDigits(extraPhone)].filter(Boolean).join(" ").toLowerCase();

export async function getAccount(phone: string): Promise<Account | null> {
  const [row] = await rows("SELECT * FROM accounts WHERE phone = ?", [phone]);
  return row ? toAccount(row) : null;
}

/** بترجع رقم الحساب، أو null لو الرقم له حساب بالفعل */
export async function createAccount(phone: string, name: string, password: string, locale: Locale): Promise<number | null> {
  const [row] = await rows(
    `INSERT INTO accounts (phone, name, password, locale, search, created_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (phone) DO NOTHING RETURNING id`,
    [phone, name, password, locale, searchText(phone, { name, email: "", extraPhone: "" }), new Date().toISOString()],
  );
  return row ? Number(row.id) : null;
}

export async function updateProfile({ id, phone }: Account, profile: Profile, locale: Locale): Promise<void> {
  const { name, extraPhone, email, address, preferences } = profile;
  await run(
    "UPDATE accounts SET name = ?, extra_phone = ?, email = ?, address = ?, preferences = ?, locale = ?, search = ? WHERE id = ?",
    [name, extraPhone, email, address, preferences, locale, searchText(phone, profile), id],
  );
}

// ---------- رابط التأكيد: بيتبعت على واتساب الرقم، وبيشتغل مرة واحدة ----------

const LINK_DAYS = 3;

export async function createLink(phone: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await run("DELETE FROM account_links WHERE phone = ? OR expires_at < ?", [phone, Date.now()]);
  await run("INSERT INTO account_links (token, phone, expires_at) VALUES (?, ?, ?)", [
    fingerprint(token),
    phone,
    Date.now() + LINK_DAYS * 24 * 60 * 60_000,
  ]);
  return token;
}

/** رقم صاحب الرابط، أو null لو اتستخدم أو مدته خلصت */
export async function readLink(token: string): Promise<string | null> {
  const [row] = await rows("SELECT phone FROM account_links WHERE token = ? AND expires_at > ?", [fingerprint(token), Date.now()]);
  return row ? String(row.phone) : null;
}

/** بيفعّل الحساب بكلمة سر جديدة، وبيخرّج أي حد كان داخل عليه. بترجع رقم الحساب */
export async function activateAccount(token: string, name: string, password: string, locale: Locale): Promise<number | null> {
  const [link] = await rows("DELETE FROM account_links WHERE token = ? AND expires_at > ? RETURNING phone", [
    fingerprint(token),
    Date.now(),
  ]);
  if (!link) return null;
  const phone = String(link.phone);
  const now = new Date().toISOString();
  const [account] = await rows(
    `INSERT INTO accounts (phone, name, password, locale, search, verified_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (phone) DO UPDATE SET name = excluded.name, password = excluded.password, verified_at = excluded.verified_at
     RETURNING *`,
    [phone, name, password, locale, searchText(phone, { name, email: "", extraPhone: "" }), now, now],
  );
  const { id, ...profile } = toAccount(account);
  await run("UPDATE accounts SET search = ? WHERE id = ?", [searchText(phone, profile), id]);
  await run("DELETE FROM account_sessions WHERE account_id = ?", [id]);
  return id;
}

/** آخر اسم ولغة حجز بيهم الرقم */
export async function lastContact(phone: string): Promise<{ name: string; locale: Locale } | null> {
  const [row] = await rows(
    `SELECT json_extract(data, '$.booking.name') AS name, json_extract(data, '$.locale') AS locale
     FROM bookings WHERE customer = ? ORDER BY name = '', created_at DESC LIMIT 1`,
    [phone],
  );
  return row ? { name: String(row.name ?? ""), locale: asLocale(String(row.locale)) } : null;
}

// ---------- حجوزات العميل ----------

/** بيضيف حجز قديم للحساب، بشرط إنه بنفس رقم الهاتف */
export async function claimBooking({ id, phone }: Pick<Account, "id" | "phone">, reference: string): Promise<boolean> {
  return (
    (await run("UPDATE bookings SET account = ? WHERE reference = ? AND customer = ? AND (account IS NULL OR account = ?)", [
      id,
      reference,
      phone,
      id,
    ])) > 0
  );
}

/** اللي اتعمل من الحساب أو اتضاف له، وكل حجوزات الرقم لو متأكد. الأحدث الأول */
export async function getAccountTrips({ id, phone, verified }: Account, locale: Locale): Promise<AccountTrip[]> {
  const list = await rows(
    `SELECT * FROM bookings WHERE account = ? ${verified ? "OR customer = ?" : ""} ORDER BY trip_at DESC`,
    verified ? [id, phone] : [id],
  );
  const names = new Map((await getFleet()).map(({ slug, name }) => [slug, name[locale]]));
  return list.map(toBooking).map(({ reference, status, booking, vehicleName, price, driver }) => ({
    reference,
    status,
    tripType: booking.tripType,
    date: booking.date,
    time: booking.time,
    returnAt: booking.roundTrip ? { date: booking.returnDate, time: booking.returnTime } : null,
    pickup: booking.pickup?.address ?? "",
    dropoff: booking.dropoff?.address ?? "",
    vehicle: names.get(booking.vehicle) ?? vehicleName,
    price: status === "new" || status === "cancelled" ? null : price,
    driver: status === "confirmed" || status === "completed" ? driver : "",
  }));
}

// ---------- العروض ----------

const toOffer = (row: Row): Offer => ({
  ...(JSON.parse(String(row.data)) as OfferContent),
  id: Number(row.id),
  customer: String(row.customer),
  expiresOn: String(row.expires_on),
  author: String(row.author),
});

/** العروض السارية للعميل: العامة، والخاصة برقمه لو متأكد */
export async function getAccountOffers({ phone, verified }: Account): Promise<Offer[]> {
  return (
    await rows(
      `SELECT * FROM offers WHERE customer IN ('', ?) AND (expires_on = '' OR expires_on >= ?)
       ORDER BY customer = '', id DESC`,
      [verified ? phone : "", cairoDay()],
    )
  ).map(toOffer);
}

/** للداشبورد: كل العروض، أو عروض عميل واحد */
export async function listOffers(customer?: string): Promise<Offer[]> {
  return (
    customer === undefined
      ? await rows("SELECT * FROM offers ORDER BY id DESC")
      : await rows("SELECT * FROM offers WHERE customer = ? ORDER BY id DESC", [customer])
  ).map(toOffer);
}

export async function addOffer(customer: string, content: OfferContent, expiresOn: string, author: string): Promise<void> {
  await run("INSERT INTO offers (customer, data, expires_on, author, created_at) VALUES (?, ?, ?, ?, ?)", [
    customer,
    JSON.stringify(content),
    expiresOn,
    author,
    new Date().toISOString(),
  ]);
}

export async function deleteOffer(id: number): Promise<void> {
  await run("DELETE FROM offers WHERE id = ?", [id]);
}
