import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { toAccount, type Account } from "@/lib/account/store";
import { rows, run } from "@/lib/db";
import { fingerprint } from "./session";

/** دخول العميل لحسابه في الموقع. منفصل تمامًا عن دخول لوحة التحكم */
const COOKIE = "alsultan-account";
const DAYS = 60;

export async function startCustomerSession(account: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + DAYS * 24 * 60 * 60_000;
  await run("DELETE FROM account_sessions WHERE expires_at < ?", [Date.now()]);
  await run("INSERT INTO account_sessions (token, account_id, expires_at) VALUES (?, ?, ?)", [fingerprint(token), account, expires]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endCustomerSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM account_sessions WHERE token = ?", [fingerprint(token)]);
  jar.delete(COOKIE);
}

/** بيقفل كل الأجهزة التانية بعد تغيير كلمة السر */
export async function endOtherCustomerSessions(account: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await run("DELETE FROM account_sessions WHERE account_id = ? AND token <> ?", [account, fingerprint(token)]);
}

export const currentCustomer = cache(async (): Promise<Account | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await rows(
    `SELECT accounts.* FROM account_sessions JOIN accounts ON accounts.id = account_sessions.account_id
     WHERE account_sessions.token = ? AND account_sessions.expires_at > ?`,
    [fingerprint(token), Date.now()],
  );
  return row ? toAccount(row) : null;
});
