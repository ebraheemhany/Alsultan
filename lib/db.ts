import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client, type InArgs, type Row } from "@libsql/client";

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
    data TEXT NOT NULL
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
  "CREATE TABLE IF NOT EXISTS hits (bucket TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS hits_bucket ON hits (bucket, at)",
];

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
  return client;
}

// في التطوير الملف ده بيتحمل من جديد مع كل تعديل، فالاتصال بيتحفظ على globalThis
const store = globalThis as { alsultanDb?: Promise<Client> };

export function database(): Promise<Client> {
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
