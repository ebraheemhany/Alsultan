import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createFirstAdmin } from "@/app/admin/actions";
import { AuthForm } from "@/components/admin/AuthForm";
import { hasAdmins } from "@/lib/auth/session";

export const metadata: Metadata = { title: "إنشاء حساب المدير" };

/** بتفتح مرة واحدة بس، قبل ما يبقى فيه أي حساب */
export default async function SetupPage() {
  await connection();
  if (await hasAdmins()) redirect("/admin/login");
  return (
    <>
      <h1 className="text-4xl leading-snug">إنشاء حساب المدير</h1>
      <p className="mt-2 mb-7 text-muted-foreground">أول حساب في لوحة التحكم. يمكنك إضافة حسابات أخرى من الإعدادات.</p>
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
            hint: "10 حروف على الأقل.",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ name: "key", label: "كود التفعيل", type: "password", autoComplete: "off", hint: "قيمة ADMIN_SETUP_KEY في إعدادات الاستضافة." }]
            : []),
        ]}
      />
    </>
  );
}
