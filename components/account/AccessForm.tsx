"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa6";
import { activate, register, signIn } from "@/app/[locale]/account/actions";
import { TextField } from "@/components/booking/TextField";
import { Link, useRouter } from "@/i18n/navigation";
import { useSite } from "@/lib/site";
import { accountCard, FormAlert, goldButton, PasswordField, useAccountForm } from "./form";

/** دخول العميل أو فتح حساب جديد. reference: رقم الحجز اللي جاي منه، بيتضاف لحسابه بعد الدخول */
export function AccessForm({ reference }: { reference?: string }) {
  const t = useTranslations("Account");
  const { whatsappUrl } = useSite();
  const [mode, setMode] = useState<"login" | "register">(reference ? "register" : "login");
  return (
    <div className={`${accountCard} mx-auto max-w-lg`}>
      <div role="group" aria-label={t("title")} className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-muted p-1.5">
        {(["login", "register"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
            className={`min-h-11 rounded-full px-3 font-semibold transition-colors ${
              mode === option ? "bg-night text-white dark:bg-gold dark:text-night" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t(option)}
          </button>
        ))}
      </div>
      {mode === "login" ? <LoginForm reference={reference} /> : <RegisterForm reference={reference} />}
      <a
        href={whatsappUrl(t("forgotMessage"))}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex items-center justify-center gap-2 py-2 text-center text-sm font-semibold text-brand hover:underline"
      >
        <FaWhatsapp className="h-4 w-4 shrink-0" />
        {t("forgot")}
      </a>
    </div>
  );
}

function LoginForm({ reference }: { reference?: string }) {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const { bind, onSubmit, pending, alert } = useAccountForm(
    { phone: "", password: "" },
    (values) => signIn({ ...values, reference }),
    { phone: "phone" },
  );
  return (
    <form noValidate onSubmit={onSubmit} className="space-y-3">
      <TextField id="phone" label={tBooking("phone")} type="tel" autoComplete="username" dir="ltr" placeholder="+20 1xx xxx xxxx" {...bind("phone")} />
      <PasswordField id="password" label={t("password")} autoComplete="current-password" {...bind("password")} />
      <FormAlert>{alert}</FormAlert>
      <button disabled={pending} className={`${goldButton} w-full text-lg`}>
        {t(pending ? "working" : "loginSubmit")}
      </button>
    </form>
  );
}

function RegisterForm({ reference }: { reference?: string }) {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const locale = useLocale();
  const { bind, onSubmit, pending, alert } = useAccountForm(
    { name: "", phone: "", password: "", reference: reference ?? "" },
    (values) => register(values, locale),
    { name: "name", phone: "phone", password: "password" },
  );
  return (
    <form noValidate onSubmit={onSubmit} className="space-y-3">
      <TextField id="name" label={tBooking("name")} autoComplete="name" {...bind("name")} />
      <TextField id="phone" label={tBooking("phone")} type="tel" autoComplete="username" dir="ltr" placeholder="+20 1xx xxx xxxx" {...bind("phone")} />
      <PasswordField id="password" label={t("password")} hint={t("passwordHint")} autoComplete="new-password" {...bind("password")} />
      <TextField id="reference" label={tBooking("reference")} hint={tBooking("optional")} autoComplete="off" dir="ltr" placeholder="SL-XXXXXXXX" {...bind("reference")} />
      <FormAlert>{alert}</FormAlert>
      <button disabled={pending} className={`${goldButton} w-full text-lg`}>
        {t(pending ? "working" : "registerSubmit")}
      </button>
      <p className="pt-1 text-center text-sm leading-relaxed text-muted-foreground">
        <Link href="/privacy-policy" target="_blank" className="underline hover:text-foreground">
          {useTranslations("Nav")("privacy")}
        </Link>
      </p>
    </form>
  );
}

/** من رابط واتساب: بيأكد الرقم وبيختار كلمة سر جديدة */
export function ActivateForm({ token, name }: { token: string; name: string }) {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const locale = useLocale();
  const router = useRouter();
  const { bind, onSubmit, pending, done, alert } = useAccountForm(
    { name, password: "" },
    (values) => activate({ ...values, token }, locale),
    { name: "name", password: "password" },
    { onDone: () => router.replace("/account") },
  );
  const busy = pending || done;
  return (
    <form noValidate onSubmit={onSubmit} className={`${accountCard} mx-auto max-w-lg space-y-3`}>
      <TextField id="name" label={tBooking("name")} autoComplete="name" {...bind("name")} />
      <PasswordField id="password" label={t("newPassword")} hint={t("passwordHint")} autoComplete="new-password" {...bind("password")} />
      <FormAlert>{alert}</FormAlert>
      <button disabled={busy} className={`${goldButton} w-full text-lg`}>
        {t(busy ? "working" : "activateSubmit")}
      </button>
    </form>
  );
}
