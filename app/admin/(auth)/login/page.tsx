import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { AuthForm } from "@/components/admin/AuthForm";
import { currentAdmin, hasAdmins } from "@/lib/auth/session";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  if (!(await hasAdmins())) redirect("/admin/setup");
  return (
    <>
      <h1 className="mb-7 text-4xl leading-snug">لوحة التحكم</h1>
      <AuthForm
        action={login}
        submit="دخول"
        fields={[
          { name: "email", label: "البريد الإلكتروني", type: "email", autoComplete: "username" },
          { name: "password", label: "كلمة السر", type: "password", autoComplete: "current-password" },
        ]}
      />
    </>
  );
}
