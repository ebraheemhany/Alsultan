import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client, type InArgs, type InStatement, type Row } from "@libsql/client";
import { whatsappNumber } from "@/lib/admin/customer";

/**
 * قاعدة البيانات: على الجهاز ملف .data/alsultan.db، وبعد النشر رابط Turso (libsql://)
 * من DATABASE_URL و DATABASE_AUTH_TOKEN. نفس الكود في الحالتين.
 */
const remoteUrl = process.env.DATABASE_URL;

/** Vercel مابيحفظش الملفات، فمن غير رابط مفيش قاعدة بيانات والموقع بيعرض المحتوى الأصلي */
export const hasDatabase = Boolean(remoteUrl) || !process.env.VERCEL;

const schema = [
  `CREATE TABLE IF NOT EXISTS bookings (
    reference TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL,
    trip_at TEXT NOT NULL,
    search TEXT NOT NULL,
    vehicle_name TEXT NOT NULL DEFAULT '',
    price INTEGER,
    driver TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL,
    customer TEXT NOT NULL DEFAULT '',
    account INTEGER
  )`,
  "CREATE INDEX IF NOT EXISTS bookings_status ON bookings (status, trip_at)",
  "CREATE INDEX IF NOT EXISTS bookings_created ON bookings (created_at)",
  `CREATE TABLE IF NOT EXISTS booking_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL,
    at TEXT NOT NULL,
    author TEXT NOT NULL,
    text TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS booking_events_reference ON booking_events (reference)",
  `CREATE TABLE IF NOT EXISTS items (
    collection TEXT NOT NULL,
    slug TEXT NOT NULL,
    position INTEGER NOT NULL,
    published INTEGER NOT NULL DEFAULT 1,
    data TEXT NOT NULL,
    PRIMARY KEY (collection, slug)
  )`,
  "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  `CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    data BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  // حسابات العملاء في الموقع. phone بصيغة واتساب زي bookings.customer
  `CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password TEXT NOT NULL,
    extra_phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    preferences TEXT NOT NULL DEFAULT '',
    locale TEXT NOT NULL,
    search TEXT NOT NULL,
    verified_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS account_sessions (
    token TEXT PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  "CREATE TABLE IF NOT EXISTS account_links (token TEXT PRIMARY KEY, phone TEXT NOT NULL, expires_at INTEGER NOT NULL)",
  // customer = '' يعني العرض لكل العملاء
  `CREATE TABLE IF NOT EXISTS offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL,
    expires_on TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS offers_customer ON offers (customer)",
  "CREATE TABLE IF NOT EXISTS hits (bucket TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS hits_bucket ON hits (bucket, at)",
];

/** بيضيف عمود لقواعد البيانات اللي اتعملت قبله، ويملاه للحجوزات القديمة، مرة واحدة */
async function addColumn(client: Client, name: string, type: string, fill: () => Promise<InStatement[]> = async () => []) {
  const exists = async () =>
    (await client.execute("PRAGMA table_info(bookings)")).rows.some((column) => column.name === name);
  if (await exists()) return;
  try {
    await client.batch([`ALTER TABLE bookings ADD COLUMN ${name} ${type}`, ...(await fill())], "write");
  } catch (error) {
    // نسخة تانية من السيرفر سبقت وعملتها
    if (!(await exists())) throw error;
  }
}

async function upgrade(client: Client) {
  await addColumn(client, "customer", "TEXT NOT NULL DEFAULT ''", async () =>
    (
      await client.execute("SELECT reference, json_extract(data, '$.booking.phone') AS phone FROM bookings")
    ).rows.map(({ reference, phone }) => ({
      sql: "UPDATE bookings SET customer = ? WHERE reference = ?",
      args: [whatsappNumber(String(phone ?? "")), reference],
    })),
  );
  await addColumn(client, "account", "INTEGER");
  await client.batch(
    [
      "CREATE INDEX IF NOT EXISTS bookings_customer ON bookings (customer, created_at)",
      "CREATE INDEX IF NOT EXISTS bookings_account ON bookings (account)",
    ],
    "write",
  );
}

async function connect(): Promise<Client> {
  if (!hasDatabase) throw new Error("DATABASE_URL is not set");
  let url = remoteUrl;
  if (!url) {
    const folder = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
    mkdirSync(folder, { recursive: true });
    url = `file:${path.join(folder, "alsultan.db").replaceAll("\\", "/")}`;
  }
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  if (!remoteUrl) {
    await client.execute("PRAGMA busy_timeout = 5000");
    await client.execute("PRAGMA journal_mode = WAL");
  }
  await client.batch(schema, "write");
  await upgrade(client);
  return client;
}

// في التطوير الملف ده بيتحمل من جديد مع كل تعديل، فالاتصال بيتحفظ على globalThis،
// وبيتفتح من جديد بس لو الجداول اتغيرت
const store = globalThis as { alsultanDb?: Promise<Client>; alsultanSchema?: string };
const schemaText = schema.join();

export function database(): Promise<Client> {
  if (store.alsultanSchema !== schemaText) store.alsultanDb = undefined;
  store.alsultanSchema = schemaText;
  store.alsultanDb ??= connect().catch((error) => {
    store.alsultanDb = undefined;
    throw error;
  });
  return store.alsultanDb;
}

export async function rows(sql: string, args: InArgs = []): Promise<Row[]> {
  return (await (await database()).execute({ sql, args })).rows;
}

/** بترجع عدد الصفوف اللي اتغيرت */
export async function run(sql: string, args: InArgs = []): Promise<number> {
  return (await (await database()).execute({ sql, args })).rowsAffected;
}

export async function batch(statements: { sql: string; args: InArgs }[]): Promise<void> {
  await (await database()).batch(statements, "write");
}

/** false لو نفس الـ bucket عدى الحد المسموح في المدة */
export async function withinLimit(bucket: string, limit: number, minutes: number): Promise<boolean> {
  const now = Date.now();
  const [{ total }] = await rows("SELECT COUNT(*) AS total FROM hits WHERE bucket = ? AND at > ?", [
    bucket,
    now - minutes * 60_000,
  ]);
  if (Number(total) >= limit) return false;
  await batch([
    { sql: "DELETE FROM hits WHERE at < ?", args: [now - 24 * 60 * 60_000] },
    { sql: "INSERT INTO hits (bucket, at) VALUES (?, ?)", args: [bucket, now] },
  ]);
  return true;
}
