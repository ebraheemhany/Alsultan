"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { addAdmin, changePassword, removeAdmin, type Result } from "@/app/admin/actions";
import { adminPasswordHint } from "@/lib/auth/rules";
import type { Admin } from "@/lib/auth/session";
import { ConfirmButton } from "./ConfirmButton";
import { Field } from "./editor";
import { iconButton, inputClass, Panel, quietButton } from "./ui";

const control = `${inputClass} h-11`;

export function Accounts({ admins, current }: { admins: Admin[]; current: number }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel title="حسابات لوحة التحكم" lead="كل حساب له نفس الصلاحيات الكاملة.">
        <ul className="mb-6 divide-y divide-border">
          {admins.map(({ id, name, email }) => (
            <li key={id} className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {name} {id === current && <span className="text-sm text-muted-foreground">(أنت)</span>}
                </span>
                <span dir="ltr" className="block truncate text-sm text-muted-foreground rtl:text-right">{email}</span>
              </span>
              {id !== current && (
                <ConfirmButton
                  title={`حذف حساب ${name}؟`}
                  description="سيتم تسجيل خروجه فورًا ولن يستطيع الدخول إلى لوحة التحكم."
                  confirmLabel="حذف الحساب"
                  label={`حذف حساب ${name}`}
                  action={() => removeAdmin(id)}
                  className={`${iconButton} hover:text-destructive`}
                >
                  <Trash2 className="h-4 w-4" />
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
        <AccountForm
          submit="إضافة حساب"
          done="تمت إضافة الحساب."
          action={(form) => addAdmin({ name: form.name, email: form.email, password: form.password })}
          fields={[
            { name: "name", label: "الاسم", autoComplete: "off" },
            { name: "email", label: "البريد الإلكتروني", type: "email", autoComplete: "off" },
            { name: "password", label: "كلمة سر مؤقتة", type: "password", autoComplete: "new-password", hint: adminPasswordHint },
          ]}
        />
      </Panel>
      <Panel title="تغيير كلمة السر" lead="يتم تسجيل الخروج من أي جهاز آخر مفتوح بحسابك.">
        <AccountForm
          submit="تغيير كلمة السر"
          done="تم تغيير كلمة السر."
          action={(form) => changePassword(form.current, form.next)}
          fields={[
            { name: "current", label: "كلمة السر الحالية", type: "password", autoComplete: "current-password" },
            { name: "next", label: "كلمة السر الجديدة", type: "password", autoComplete: "new-password", hint: adminPasswordHint },
          ]}
        />
      </Panel>
    </div>
  );
}

function AccountForm({
  fields,
  action,
  submit,
  done,
}: {
  fields: { name: string; label: string; type?: string; autoComplete: string; hint?: string }[];
  action: (form: Record<string, string>) => Promise<Result>;
  submit: string;
  done: string;
}) {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        startTransition(async () => {
          const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
          const outcome = await action(values).catch((): Result => ({ error: "تعذر الاتصال. حاول مرة أخرى." }));
          setResult(outcome);
          if (!outcome.error) form.reset();
        });
      }}
    >
      {fields.map(({ name, label, type = "text", autoComplete, hint }) => (
        <Field key={name} label={label} hint={hint}>
          <input name={name} type={type} required autoComplete={autoComplete} dir={type === "text" ? undefined : "ltr"} className={control} />
        </Field>
      ))}
      {result && (
        <p role="status" className={`text-sm font-medium ${result.error ? "text-destructive" : "text-success"}`}>
          {result.error ?? done}
        </p>
      )}
      <button disabled={pending} className={quietButton}>
        {submit}
      </button>
    </form>
  );
}
