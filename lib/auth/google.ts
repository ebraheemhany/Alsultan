import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { SITE_URL } from "@/lib/seo";

/**
 * الدخول بحساب Google (OAuth 2.0 مع PKCE). جوجل بيأكد البريد بس،
 * ومين يدخل لوحة التحكم بيتحدد من جدول users في app/admin/google/callback/route.ts.
 */
const COOKIE = "alsultan-google";
const PATH = "/admin/google";
/** لازم يتسجل بنفس الحروف في Google Cloud Console */
const redirectUri = `${SITE_URL}${PATH}/callback`;

export const googleReady = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
/** على الجهاز الزرار بيظهر من غير المفاتيح كمان، وبيقول إيه الناقص */
export const showGoogle = () => googleReady() || process.env.NODE_ENV !== "production";

/** بيرجع رابط صفحة جوجل، وبيحفظ الأكواد اللي هنتأكد بيها من الرد */
export async function startGoogle(): Promise<string> {
  const [state, nonce, verifier] = [0, 1, 2].map(() => randomBytes(32).toString("base64url"));
  (await cookies()).set(COOKIE, [state, nonce, verifier].join("."), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: PATH,
    maxAge: 10 * 60,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
    hl: "ar",
  })}`;
}

export interface GoogleProfile {
  email: string;
  name: string;
}

/** بيانات صاحب الحساب بعد رجوعه من جوجل، أو null لو الرد مش سليم */
export async function finishGoogle(params: URLSearchParams): Promise<GoogleProfile | null> {
  const jar = await cookies();
  const [state, nonce, verifier] = (jar.get(COOKIE)?.value ?? "").split(".");
  jar.delete({ name: COOKIE, path: PATH });
  const code = params.get("code");
  if (!state || !code || params.get("state") !== state) return null;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;

  // التوكن جاي من جوجل مباشرة على HTTPS، فمش محتاج مراجعة التوقيع. باقي بياناته لازم تتراجع
  const { id_token } = z.object({ id_token: z.string() }).parse(await response.json());
  const claims = z
    .object({
      iss: z.enum(["https://accounts.google.com", "accounts.google.com"]),
      aud: z.literal(process.env.GOOGLE_CLIENT_ID!),
      exp: z.number().min(Date.now() / 1000),
      nonce: z.literal(nonce),
      email: z.email().toLowerCase(),
      email_verified: z.literal(true),
      name: z.string().trim().optional(),
    })
    .parse(JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString()));
  return { email: claims.email, name: (claims.name || claims.email.split("@")[0]).slice(0, 80) };
}
