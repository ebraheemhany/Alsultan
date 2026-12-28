import "server-only";
import { cache } from "react";
import { batch, hasDatabase, rows } from "@/lib/db";

/**
 * المحتوى اللي الداشبورد بتعدله. كل مجموعة بتفضل تتقرا من ملفها في content/
 * لحد أول تعديل من الداشبورد، وبعدها قاعدة البيانات هي الأصل.
 */
export type Collection = "vehicles" | "services" | "destinations";
export interface Item<T> {
  slug: string;
  published: boolean;
  data: T;
}

const read = cache(async (collection: Collection) =>
  hasDatabase
    ? rows("SELECT slug, published, data FROM items WHERE collection = ? ORDER BY position", [collection])
    : [],
);

export async function getItems<T extends { slug: string }>(collection: Collection, defaults: T[]): Promise<Item<T>[]> {
  const saved = await read(collection);
  if (saved.length === 0) return defaults.map((data) => ({ slug: data.slug, published: true, data }));
  return saved.map(({ slug, published, data }) => ({
    slug: String(slug),
    published: Boolean(published),
    data: JSON.parse(String(data)) as T,
  }));
}

/** بيكتب المجموعة كلها مرة واحدة، فالترتيب والحذف والتعديل نفس العملية */
export async function saveItems<T>(collection: Collection, items: Item<T>[]): Promise<void> {
  await batch([
    { sql: "DELETE FROM items WHERE collection = ?", args: [collection] },
    ...items.map(({ slug, published, data }, position) => ({
      sql: "INSERT INTO items (collection, slug, position, published, data) VALUES (?, ?, ?, ?, ?)",
      args: [collection, slug, position, Number(published), JSON.stringify(data)],
    })),
  ]);
}

const readSettings = cache(async () =>
  hasDatabase
    ? new Map((await rows("SELECT key, value FROM settings")).map(({ key, value }) => [String(key), String(value)]))
    : new Map<string, string>(),
);

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const value = (await readSettings()).get(key);
  return value === undefined ? fallback : (JSON.parse(value) as T);
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  await batch([
    {
      sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
      args: [key, JSON.stringify(value)],
    },
  ]);
}

/** النص اللي لسه ماتترجمش بيظهر بالإنجليزي، ولو مفيش فبالعربي */
export function fillLocales<T>(value: T): T {
  if (Array.isArray(value)) return value.map(fillLocales) as T;
  if (typeof value !== "object" || value === null) return value;
  const record = value as Record<string, unknown>;
  if (typeof record.ar === "string") {
    const fallback = record.en || record.ar;
    return Object.fromEntries(
      Object.entries(record).map(([key, text]) => [key, text === "" ? (key === "en" ? record.ar : fallback) : text]),
    ) as T;
  }
  return Object.fromEntries(Object.entries(record).map(([key, item]) => [key, fillLocales(item)])) as T;
}
