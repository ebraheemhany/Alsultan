"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "@/components/booking/TextField";
import type { AccountError, AccountResult } from "@/lib/account/types";

/** أدوات نماذج الحساب: القيم والإرسال ورسالة الخطأ بلغة العميل */

export const accountCard = "rounded-3xl border border-border bg-card p-5 sm:p-6";
export const goldButton =
  "flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-gold px-7 font-semibold text-night transition-opacity hover:opacity-90 disabled:opacity-60";
export const outlineButton =
  "flex min-h-13 items-center justify-center gap-2.5 rounded-full border border-border px-7 font-semibold transition-colors hover:bg-muted disabled:opacity-60";

export function useAccountForm<T extends Record<string, string>>(
  initial: T,
  action: (values: T) => Promise<AccountResult>,
  /** الخطأ بيظهر تحت خانته، واللي مالوش خانة بيظهر فوق الزرار */
  fields: Partial<Record<AccountError, keyof T>>,
  { onDone, clear = false }: { onDone?: () => void; clear?: boolean } = {},
) {
  const t = useTranslations("Account");
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<AccountError | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  const field = error && fields[error];

  return {
    values,
    pending,
    done,
    alert: error && !field ? t(`errors.${error}`) : null,
    bind: (key: keyof T) => ({
      value: values[key],
      disabled: pending,
      error: error && field === key ? t(`errors.${error}`) : undefined,
      onChange: (value: string) => {
        setDone(false);
        if (field === key) setError(null);
        setValues((current) => ({ ...current, [key]: value }));
      },
    }),
    onSubmit: (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);
      startTransition(async () => {
        const result = await action(values).catch((): AccountResult => ({ error: "unavailable" }));
        setError(result.error ?? null);
        setDone(!result.error);
        if (result.error) return;
        if (clear) setValues(initial);
        onDone?.();
      });
    },
  };
}

export function FormAlert({ children }: { children: React.ReactNode }) {
  return children ? (
    <p role="alert" className="text-sm font-semibold text-destructive">
      {children}
    </p>
  ) : null;
}

export function PasswordField(props: Omit<React.ComponentProps<typeof TextField>, "type" | "dir" | "multiline">) {
  const t = useTranslations("Account");
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="relative">
      <TextField {...props} type={shown ? "text" : "password"} dir="ltr" className="pe-10 rtl:ps-10 rtl:pe-0" />
      <button
        type="button"
        aria-label={t("showPassword")}
        aria-pressed={shown}
        onClick={() => setShown(!shown)}
        className="absolute end-2 top-4 flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon className="h-5 w-5" />
      </button>
    </div>
  );
}
