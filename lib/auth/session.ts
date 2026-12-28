import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { rows, run } from "@/lib/db";

const COOKIE = "alsultan-admin";
const DAYS = 14;

export interface Admin {
  id: number;
  name: string;
  email: string;
}

// اللي في قاعدة البيانات بصمة الكود مش الكود نفسه
export const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + DAYS * 24 * 60 * 60_000;
  await run("DELETE FROM sessions WHERE expires_at < ?", [Date.now()]);
  await run("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", [fingerprint(token), userId, expires]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token = ?", [fingerprint(token)]);
  jar.delete({ name: COOKIE, path: "/admin" });
}

/** بيقفل كل الأجهزة التانية بعد تغيير كلمة السر */
export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await run("DELETE FROM sessions WHERE user_id = ? AND token <> ?", [userId, fingerprint(token)]);
}

export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await rows(
    `SELECT users.id, users.name, users.email FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = ? AND sessions.expires_at > ?`,
    [fingerprint(token), Date.now()],
  );
  return user ? { id: Number(user.id), name: String(user.name), email: String(user.email) } : null;
});

/** لازم تتنادى في أول كل صفحة وكل action في الداشبورد. أول مرة بتفتح إنشاء الحساب */
export async function requireAdmin(): Promise<Admin> {
  return (await currentAdmin()) ?? redirect((await hasAdmins()) ? "/admin/login" : "/admin/setup");
}

export const hasAdmins = async () => (await rows("SELECT 1 FROM users LIMIT 1")).length > 0;
