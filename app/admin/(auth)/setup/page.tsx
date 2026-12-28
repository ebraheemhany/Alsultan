import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createFirstAdmin } from "@/app/admin/actions";
import { AuthForm } from "@/components/admin/AuthForm";
import { GoogleButton } from "@/components/admin/GoogleButton";
import { authButton } from "@/components/admin/ui";
import { adminPasswordHint, MIN_ADMIN_PASSWORD } from "@/lib/auth/rules";
import { currentAdmin, hasAdmins } from "@/lib/auth/session";

export const metadata: Metadata = { title: "إنشاء حساب المدير" };

/** الفورم بيظهر قبل أول حساب بس. بعده أي حساب بيضيفه مدير من الإعدادات، عشان محدش غريب يسجل نفسه */
export default async function SetupPage() {
  await connection();
  if (await currentAdmin()) redirect("/admin");
  if (await hasAdmins()) {
    return (
      <>
        <h1 className="px-2 text-3xl leading-snug sm:text-4xl">إضافة حساب جديد</h1>
        <p className="mt-1.5 mb-5 px-2 leading-relaxed text-white/85">
          يوجد حساب مدير بالفعل، والحسابات الجديدة يضيفها المدير من داخل لوحة التحكم: الإعدادات، ثم «إضافة حساب».
        </p>
        <Link href="/admin/login" className={authButton}>
          تسجيل الدخول
          <ArrowLeft className="h-5 w-5 shrink-0" />
        </Link>
      </>
    );
  }
  return (
    <>
      <h1 className="px-2 text-3xl leading-snug sm:text-4xl">إنشاء حساب المدير</h1>
      <p className="mt-1.5 mb-5 px-2 text-sm leading-relaxed text-white/85">أول حساب في لوحة التحكم. يمكنك إضافة حسابات أخرى من الإعدادات.</p>
      <AuthForm
        action={createFirstAdmin}
        submit="إنشاء الحساب"
        fields={[
          { name: "name", label: "الاسم", autoComplete: "name" },
          { name: "email", label: "البريد الإلكتروني", type: "email", autoComplete: "username" },
          {
            name: "password",
            label: "كلمة السر",
            type: "password",
            autoComplete: "new-password",
            minLength: MIN_ADMIN_PASSWORD,
            hint: adminPasswordHint,
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ name: "key" as const, label: "كود التفعيل", type: "password" as const, autoComplete: "off", hint: "قيمة ADMIN_SETUP_KEY في إعدادات الاستضافة." }]
            : []),
        ]}
      />
      {/* بعد النشر أول حساب محتاج كود التفعيل، فمن الفورم بس */}
      {process.env.NODE_ENV !== "production" && <GoogleButton label="التسجيل بحساب Google" />}
    </>
  );
}
