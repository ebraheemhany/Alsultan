import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { startFirstAdmin } from "@/lib/auth/firstAdmin";
import { finishGoogle, googleReady } from "@/lib/auth/google";
import { startSession } from "@/lib/auth/session";
import { rows } from "@/lib/db";

/** الرجوع من جوجل. اللي بريده مش في users مابيدخلش، مهما كان حسابه في جوجل سليم */
export async function GET({ nextUrl }: NextRequest) {
  if (!googleReady()) redirect("/admin/login?google=setup");
  const profile = await finishGoogle(nextUrl.searchParams).catch((error) => {
    console.error("Google sign-in", error);
    return null;
  });
  // العميل رجع من صفحة جوجل من غير ما يكمل
  if (nextUrl.searchParams.get("error") === "access_denied") redirect("/admin/login");
  if (!profile) redirect("/admin/login?google=failed");

  const [user] = await rows("SELECT id FROM users WHERE email = ?", [profile.email]);
  if (user) {
    await startSession(Number(user.id));
    redirect("/admin");
  }
  // أول حساب على الجهاز بس. بعد النشر أول حساب محتاج ADMIN_SETUP_KEY من الفورم
  if (process.env.NODE_ENV !== "production") {
    const password = randomBytes(32).toString("base64url");
    if (await startFirstAdmin({ ...profile, password })) redirect("/admin");
  }
  redirect("/admin/login?google=unknown");
}
