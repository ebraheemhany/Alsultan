"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { IntlMessageFormat } from "intl-messageformat";
import { z } from "zod";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { destinationSchema, legalSchema, serviceSchema, siteSchema, vehicleSchema } from "@/lib/admin/schemas";
import { statusLabels } from "@/lib/admin/labels";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { endOtherSessions, endSession, hasAdmins, requireAdmin, startSession } from "@/lib/auth/session";
import { deleteBooking, getBooking, updateBooking } from "@/lib/booking/store";
import { BOOKING_STATUSES, type BookingFollowUp } from "@/lib/booking/stored";
import { getDestinationItems } from "@/lib/data/destinations";
import { getVehicleItems } from "@/lib/data/fleet";
import { saveItems, saveSetting, type Collection, type Item } from "@/lib/data/items";
import { legalDefaults, type LegalKey } from "@/lib/data/legal";
import { getServiceItems } from "@/lib/data/services";
import { flatten, getDefaultMessages, getTextOverrides, type TextOverrides } from "@/lib/data/texts";
import { rows, run, withinLimit } from "@/lib/db";
import { clientAddress } from "@/lib/request";

/** كل عملية بترجع رسالة خطأ تتعرض للأدمن، أو {} لو تمت */
export interface Result {
  error?: string;
}

const publish = () => revalidatePath("/", "layout");
const firstIssue = (error: z.ZodError): Result => ({ error: error.issues[0]?.message ?? "البيانات غير صحيحة" });

// ---------- الدخول ----------

const passwordSchema = z.string().min(10, "كلمة السر: 10 حروف على الأقل").max(200);
const accountSchema = z.object({
  name: z.string().trim().min(2, "اكتب الاسم").max(80),
  email: z.email("البريد الإلكتروني غير صحيح").trim().toLowerCase().max(200),
  password: passwordSchema,
});

export async function login(_: Result, form: FormData): Promise<Result> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const address = clientAddress(await headers());
  if (!(await withinLimit(`login:${address}`, 10, 15)) || !(await withinLimit(`login:${email}`, 20, 15))) {
    return { error: "محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة." };
  }
  const [user] = await rows("SELECT id, password FROM users WHERE email = ?", [email]);
  // نفس الوقت سواء البريد موجود أو لا، عشان محدش يعرف مين له حساب
  const valid = user ? await verifyPassword(password, String(user.password)) : (await hashPassword(password), false);
  if (!valid) return { error: "البريد الإلكتروني أو كلمة السر غير صحيحة." };
  await startSession(Number(user.id));
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** أول حساب بس. بعد النشر محتاج ADMIN_SETUP_KEY عشان محدش يسبق صاحب الموقع */
export async function createFirstAdmin(_: Result, form: FormData): Promise<Result> {
  if (await hasAdmins()) redirect("/admin/login");
  if (process.env.NODE_ENV === "production") {
    if (!(await withinLimit(`setup:${clientAddress(await headers())}`, 10, 15))) return { error: "محاولات كثيرة." };
    if (!process.env.ADMIN_SETUP_KEY || form.get("key") !== process.env.ADMIN_SETUP_KEY) {
      return { error: "كود التفعيل غير صحيح." };
    }
  }
  const account = accountSchema.safeParse(Object.fromEntries(form));
  if (!account.success) return firstIssue(account.error);
  const { name, email, password } = account.data;
  const added = await run(
    `INSERT INTO users (name, email, password, created_at)
     SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)`,
    [name, email, await hashPassword(password), new Date().toISOString()],
  );
  if (!added) redirect("/admin/login");
  const [user] = await rows("SELECT id FROM users WHERE email = ?", [email]);
  await startSession(Number(user.id));
  redirect("/admin");
}

export async function addAdmin(input: { name: string; email: string; password: string }): Promise<Result> {
  await requireAdmin();
  const account = accountSchema.safeParse(input);
  if (!account.success) return firstIssue(account.error);
  const { name, email, password } = account.data;
  const added = await run(
    "INSERT INTO users (name, email, password, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (email) DO NOTHING",
    [name, email, await hashPassword(password), new Date().toISOString()],
  );
  if (!added) return { error: "هذا البريد له حساب بالفعل." };
  revalidatePath("/admin/settings");
  return {};
}

export async function removeAdmin(id: number): Promise<Result> {
  const admin = await requireAdmin();
  if (id === admin.id) return { error: "لا يمكنك حذف حسابك." };
  await run("DELETE FROM sessions WHERE user_id = ?", [id]);
  await run("DELETE FROM users WHERE id = ?", [id]);
  revalidatePath("/admin/settings");
  return {};
}

export async function changePassword(current: string, next: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!(await withinLimit(`password:${admin.id}`, 10, 15))) return { error: "محاولات كثيرة. حاول بعد 15 دقيقة." };
  const password = passwordSchema.safeParse(next);
  if (!password.success) return firstIssue(password.error);
  const [user] = await rows("SELECT password FROM users WHERE id = ?", [admin.id]);
  if (!(await verifyPassword(String(current).slice(0, 200), String(user.password)))) {
    return { error: "كلمة السر الحالية غير صحيحة." };
  }
  await run("UPDATE users SET password = ? WHERE id = ?", [await hashPassword(password.data), admin.id]);
  await endOtherSessions(admin.id);
  return {};
}

// ---------- الحجوزات ----------

const followUpSchema: z.ZodType<BookingFollowUp> = z.object({
  status: z.enum(BOOKING_STATUSES),
  price: z.number("السعر: اكتب رقمًا").int("السعر: اكتب رقمًا صحيحًا").min(0).max(10_000_000).nullable(),
  driver: z.string().trim().max(200),
  note: z.string().trim().max(3000),
});

export async function saveFollowUp(reference: string, input: BookingFollowUp): Promise<Result> {
  const admin = await requireAdmin();
  const parsed = followUpSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const before = await getBooking(reference);
  if (!before) return { error: "الحجز غير موجود." };
  const after = parsed.data;
  const changes = [
    before.status !== after.status && `الحالة: ${statusLabels[before.status]} ← ${statusLabels[after.status]}`,
    before.price !== after.price &&
      (after.price === null ? "حذف السعر" : `السعر: ${after.price.toLocaleString("en-US")} جنيه`),
    before.driver !== after.driver && (after.driver ? `السائق: ${after.driver}` : "حذف السائق"),
    before.note !== after.note && "تعديل الملاحظات",
  ].filter((change) => change !== false);
  if (changes.length > 0) await updateBooking(reference, after, admin.name, changes);
  revalidatePath("/admin", "layout");
  return {};
}

export async function removeBooking(reference: string): Promise<Result> {
  await requireAdmin();
  await deleteBooking(reference);
  revalidatePath("/admin", "layout");
  return {};
}

// ---------- العربيات والخدمات والمدن ----------

const collections = {
  vehicles: { read: getVehicleItems, schema: vehicleSchema },
  services: { read: getServiceItems, schema: serviceSchema },
  destinations: { read: getDestinationItems, schema: destinationSchema },
} as const;

const readItems = (collection: Collection) => {
  if (!Object.hasOwn(collections, collection)) throw new Error("Unknown collection");
  return collections[collection].read() as Promise<Item<{ slug: string }>[]>;
};

/** slug = null للإضافة. الرابط مابيتغيرش بعد الإضافة عشان لينكات جوجل والحجوزات القديمة */
export async function saveItem(
  collection: Collection,
  slug: string | null,
  input: unknown,
  published: boolean,
): Promise<Result> {
  await requireAdmin();
  const items = await readItems(collection);
  const parsed = collections[collection].schema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const data = parsed.data;
  if (collection === "vehicles" && published && slug === null && "cutout" in data && !data.cutout && !data.images.length) {
    return { error: "أضف صورة للسيارة قبل إظهارها في الموقع." };
  }
  const item = { slug: data.slug, published: published === true, data };
  if (slug === null) {
    if (items.some((existing) => existing.slug === data.slug)) return { error: "الرابط مستخدم بالفعل. اختر رابطًا آخر." };
    await saveItems(collection, [...items, item]);
  } else {
    if (data.slug !== slug || !items.some((existing) => existing.slug === slug)) return { error: "العنصر غير موجود." };
    await saveItems(collection, items.map((existing) => (existing.slug === slug ? item : existing)));
  }
  publish();
  return {};
}

export async function setPublished(collection: Collection, slug: string, published: boolean): Promise<Result> {
  await requireAdmin();
  const items = await readItems(collection);
  await saveItems(
    collection,
    items.map((item) => (item.slug === slug ? { ...item, published: published === true } : item)),
  );
  publish();
  return {};
}

export async function moveItem(collection: Collection, slug: string, step: 1 | -1): Promise<Result> {
  await requireAdmin();
  const items = [...(await readItems(collection))];
  const from = items.findIndex((item) => item.slug === slug);
  const to = from + (step === 1 ? 1 : -1);
  if (from < 0 || to < 0 || to >= items.length) return {};
  [items[from], items[to]] = [items[to], items[from]];
  await saveItems(collection, items);
  publish();
  return {};
}

export async function removeItem(collection: Collection, slug: string): Promise<Result> {
  await requireAdmin();
  const items = (await readItems(collection)).filter((item) => item.slug !== slug);
  // المجموعة الفاضية معناها "اقرا المحتوى الأصلي"، فآخر عنصر بيتخفى مايتحذفش
  if (items.length === 0) return { error: "لا يمكن حذف آخر عنصر. يمكنك إخفاؤه من الموقع." };
  await saveItems(collection, items);
  publish();
  return {};
}

// ---------- النصوص والإعدادات ----------

export async function saveLegal(key: LegalKey, input: unknown): Promise<Result> {
  await requireAdmin();
  if (!Object.hasOwn(legalDefaults, key)) return { error: "الصفحة غير موجودة." };
  const parsed = legalSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  await saveSetting(`legal:${key}`, parsed.data);
  publish();
  return {};
}

export async function saveSite(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  await saveSetting("site", parsed.data);
  publish();
  return {};
}

type Ast = ReturnType<IntlMessageFormat["getAst"]>;
/** أسماء المتغيرات زي {count}، لازم تفضل موجودة عشان النص يشتغل */
const variablesIn = (ast: Ast): string[] =>
  ast.flatMap((node) => [
    ...("value" in node && node.type !== 0 ? [node.value] : []),
    ...("options" in node ? Object.values(node.options).flatMap(({ value }) => variablesIn(value)) : []),
    ...("children" in node ? variablesIn(node.children) : []),
  ]);
const signature = (text: string, locale: string) =>
  [...new Set(variablesIn(new IntlMessageFormat(text, locale).getAst()))].sort().join(",");

/** changes: المفتاح ← النص الجديد، أو null للرجوع للنص الأصلي */
export async function saveTexts(locale: string, changes: Record<string, string | null>): Promise<Result> {
  await requireAdmin();
  if (!hasLocale(routing.locales, locale)) return { error: "اللغة غير موجودة." };
  const parsed = z.record(z.string(), z.string().max(2000, "النص أطول من 2000 حرف").nullable()).safeParse(changes);
  if (!parsed.success) return firstIssue(parsed.error);
  const defaults = flatten(await getDefaultMessages(locale));
  const overrides: TextOverrides = { ...(await getTextOverrides(locale)) };
  for (const [key, value] of Object.entries(parsed.data)) {
    const original = Object.hasOwn(defaults, key) ? defaults[key] : null;
    if (original === null) return { error: "النص غير موجود." };
    const text = value?.trim();
    if (value !== null && !text) return { error: `لا يمكن ترك النص فارغًا: «${original}»` };
    if (!text || text === original) {
      delete overrides[key];
      continue;
    }
    try {
      if (signature(text, locale) !== signature(original, locale)) throw new Error();
    } catch {
      return { error: `الأجزاء بين الأقواس { } يجب أن تبقى كما هي في: «${original}»` };
    }
    overrides[key] = text;
  }
  await saveSetting(`texts:${locale}`, overrides);
  publish();
  return {};
}
