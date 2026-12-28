import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { AuthForm } from "@/components/admin/AuthForm";
import { GoogleButton } from "@/components/admin/GoogleButton";
import { authAlert } from "@/components/admin/ui";
import { showGoogle } from "@/lib/auth/google";
import { currentAdmin, hasAdmins } from "@/lib/auth/session";

export const metadata: Metadata = { title: "تسجيل الدخول" };

const googleErrors: Record<string, string> = {
  setup: "الدخول بحساب Google غير مفعّل بعد. أضف GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET، والخطوات في README.",
  failed: "لم يكتمل الدخول بحساب Google. حاول مرة أخرى.",
  unknown: "بريد Google هذا ليس له حساب هنا. يضيفه المدير من الإعدادات، ثم «إضافة حساب».",
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await currentAdmin()) redirect("/admin");
  const ready = await hasAdmins();
  const googleError = googleErrors[String((await searchParams).google)];
  return (
    <>
      <h1 className="px-2 text-3xl leading-snug sm:text-4xl">تسجيل الدخول</h1>
      <p className="mt-1.5 mb-5 px-2 text-sm leading-relaxed text-white/85">
        {ready ? "ادخل بحساب المدير لمتابعة الحجوزات والموقع." : "لا يوجد أي حساب حتى الآن. ابدأ من «حساب جديد»."}
      </p>
      {googleError && (
        <p role="alert" className={`${authAlert} mb-3`}>
          {googleError}
        </p>
      )}
      <AuthForm
        action={login}
        submit="دخول"
        fields={[
          { name: "email", label: "البريد الإلكتروني", type: "email", autoComplete: "username" },
          { name: "password", label: "كلمة السر", type: "password", autoComplete: "current-password" },
        ]}
      />
      {showGoogle() && <GoogleButton label="الدخول بحساب Google" />}
    </>
  );
}
