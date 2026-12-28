"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { whatsappNumber } from "@/lib/admin/customer";
import {
  activateAccount,
  claimBooking,
  createAccount,
  getAccount,
  updateProfile,
} from "@/lib/account/store";
import { MIN_PASSWORD, type AccountError, type AccountResult, type Profile } from "@/lib/account/types";
import {
  currentCustomer,
  endCustomerSession,
  endOtherCustomerSessions,
  startCustomerSession,
} from "@/lib/auth/customer";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { isReference } from "@/lib/booking/stored";
import { isPhone, latinDigits } from "@/lib/booking/validate";
import { rows, run, withinLimit } from "@/lib/db";
import { clientAddress } from "@/lib/request";
import { asLocale } from "@/lib/seo";

/** كل اللي العميل بيعمله في حسابه. رسايل الخطأ أسماء من Account.errors عشان تظهر بلغته */

const issue = (error: z.ZodError): AccountResult => ({ error: error.issues[0]?.message as AccountError });

const name = z.string("name").trim().min(2, "name").max(100, "name");
const phone = z.string("phone").max(100, "phone").refine(isPhone, "phone").transform(whatsappNumber);
const password = z.string("password").min(MIN_PASSWORD, "password").max(200, "password");
/** رقم حجز بيتضاف للحساب بعد الدخول. الرقم الغلط بيتجاهل، ومعاه خانة في صفحة الحساب */
const reference = z.string().max(40).optional();

const cleanReference = (value: string) => {
  const code = latinDigits(value).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^SL/, "");
  return `SL-${code}`;
};

const limited = async (bucket: string, limit: number) => !(await withinLimit(bucket, limit, 15));

const credentials = z.object({ phone, password: z.string("wrong").max(200, "wrong"), reference });

export async function signIn(input: z.input<typeof credentials>): Promise<AccountResult> {
  const parsed = credentials.safeParse(input);
  if (!parsed.success) return issue(parsed.error);
  const { data } = parsed;
  if ((await limited(`account:${clientAddress(await headers())}`, 20)) || (await limited(`account:${data.phone}`, 10))) {
    return { error: "tooMany" };
  }
  const [row] = await rows("SELECT id, password FROM accounts WHERE phone = ?", [data.phone]);
  // نفس الوقت سواء الرقم له حساب أو لا
  const valid = row ? await verifyPassword(data.password, String(row.password)) : (await hashPassword(data.password), false);
  if (!valid) return { error: "wrong" };
  await enter(Number(row.id), data.phone, data.reference);
  return {};
}

const registration = z.object({ name, phone, password, reference });

export async function register(input: z.input<typeof registration>, locale: string): Promise<AccountResult> {
  const parsed = registration.safeParse(input);
  if (!parsed.success) return issue(parsed.error);
  const { data } = parsed;
  if (await limited(`register:${clientAddress(await headers())}`, 10)) return { error: "tooMany" };
  if (await getAccount(data.phone)) return { error: "exists" };
  const account = await createAccount(data.phone, data.name, await hashPassword(data.password), asLocale(locale));
  if (account === null) return { error: "exists" };
  await enter(account, data.phone, data.reference);
  return {};
}

async function enter(id: number, phone: string, reference?: string) {
  await startCustomerSession(id);
  if (reference && isReference(cleanReference(reference))) await claimBooking({ id, phone }, cleanReference(reference));
}

const activation = z.object({ token: z.string("expired").max(100, "expired"), name, password });

export async function activate(input: z.input<typeof activation>, locale: string): Promise<AccountResult> {
  const parsed = activation.safeParse(input);
  if (!parsed.success) return issue(parsed.error);
  if (await limited(`activate:${clientAddress(await headers())}`, 20)) return { error: "tooMany" };
  const { data } = parsed;
  const account = await activateAccount(data.token, data.name, await hashPassword(data.password), asLocale(locale));
  if (account === null) return { error: "expired" };
  await startCustomerSession(account);
  return {};
}

export async function signOut(): Promise<void> {
  await endCustomerSession();
}

const optionalText = (max: number) => z.string().trim().max(max);
const profileSchema: z.ZodType<Profile> = z.object({
  name,
  extraPhone: optionalText(100).transform(latinDigits).refine((value) => !value || isPhone(value), "phone"),
  email: z.union([z.literal(""), z.email("email").trim().toLowerCase().max(200, "email")], "email"),
  address: optionalText(500),
  preferences: optionalText(800),
});

export async function saveProfile(input: Profile, locale: string): Promise<AccountResult> {
  const account = await currentCustomer();
  if (!account) return { error: "expired" };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return issue(parsed.error);
  await updateProfile(account, parsed.data, asLocale(locale));
  refresh();
  return {};
}

export async function changeAccountPassword(current: string, next: string): Promise<AccountResult> {
  const account = await currentCustomer();
  if (!account) return { error: "expired" };
  if (await limited(`account-password:${account.id}`, 10)) return { error: "tooMany" };
  const parsed = password.safeParse(next);
  if (!parsed.success) return issue(parsed.error);
  const [row] = await rows("SELECT password FROM accounts WHERE id = ?", [account.id]);
  if (!(await verifyPassword(String(current).slice(0, 200), String(row.password)))) return { error: "current" };
  await run("UPDATE accounts SET password = ? WHERE id = ?", [await hashPassword(parsed.data), account.id]);
  await endOtherCustomerSessions(account.id);
  return {};
}

export async function addBooking(value: string): Promise<AccountResult> {
  const account = await currentCustomer();
  if (!account) return { error: "expired" };
  if (await limited(`claim:${account.id}`, 10)) return { error: "tooMany" };
  const code = cleanReference(String(value).slice(0, 40));
  if (!isReference(code) || !(await claimBooking(account, code))) return { error: "reference" };
  refresh();
  return {};
}
