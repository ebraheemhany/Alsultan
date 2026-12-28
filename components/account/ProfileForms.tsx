"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, LogOut } from "lucide-react";
import { addBooking, changeAccountPassword, saveProfile, signOut } from "@/app/[locale]/account/actions";
import { TextField } from "@/components/booking/TextField";
import type { Profile } from "@/lib/account/types";
import { accountCard, FormAlert, goldButton, outlineButton, PasswordField, useAccountForm } from "./form";

function Done({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm font-semibold text-success">
      <Check className="h-4 w-4 shrink-0" />
      {children}
    </p>
  );
}

export function ProfileForm({ phone, profile }: { phone: string; profile: Profile }) {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const locale = useLocale();
  const { bind, onSubmit, pending, done, alert } = useAccountForm(
    { ...profile },
    (values) => saveProfile(values, locale),
    { name: "name", phone: "extraPhone", email: "email" },
  );
  const optional = tBooking("optional");
  return (
    <form noValidate onSubmit={onSubmit} className={accountCard}>
      <h2 className="text-2xl leading-snug">{t("profileTitle")}</h2>
      <p className="mt-1 mb-5 text-sm leading-relaxed text-muted-foreground">{t("profileLead")}</p>
      <div className="space-y-3">
        <TextField id="name" label={tBooking("name")} autoComplete="name" {...bind("name")} />
        <TextField id="phone" label={tBooking("phone")} hint={t("phoneHint")} dir="ltr" value={phone} readOnly className="text-muted-foreground" />
        <TextField id="extraPhone" label={tBooking("extraPhone")} hint={optional} type="tel" dir="ltr" {...bind("extraPhone")} />
        <TextField id="email" label={t("email")} hint={optional} type="email" autoComplete="email" dir="ltr" {...bind("email")} />
        <TextField id="address" label={t("address")} hint={optional} autoComplete="street-address" {...bind("address")} />
        <TextField id="preferences" label={t("preferences")} hint={t("preferencesHint")} multiline {...bind("preferences")} />
        <FormAlert>{alert}</FormAlert>
        {done && <Done>{t("saved")}</Done>}
        <button disabled={pending} className={`${goldButton} w-full`}>
          {t(pending ? "working" : "save")}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const t = useTranslations("Account");
  const { bind, onSubmit, pending, done, alert } = useAccountForm(
    { current: "", next: "" },
    ({ current, next }) => changeAccountPassword(current, next),
    { current: "current", password: "next" },
    { clear: true },
  );
  return (
    <details className={accountCard}>
      <summary className="cursor-pointer font-semibold">{t("passwordTitle")}</summary>
      <form noValidate onSubmit={onSubmit} className="mt-4 space-y-3">
        <PasswordField id="current" label={t("currentPassword")} autoComplete="current-password" {...bind("current")} />
        <PasswordField id="next" label={t("newPassword")} hint={t("passwordHint")} autoComplete="new-password" {...bind("next")} />
        <FormAlert>{alert}</FormAlert>
        {done && <Done>{t("passwordDone")}</Done>}
        <button disabled={pending} className={`${outlineButton} w-full`}>
          {t(pending ? "working" : "save")}
        </button>
      </form>
    </details>
  );
}

/** حجز اتعمل قبل الحساب، برقمه */
export function ClaimForm() {
  const t = useTranslations("Account");
  const tBooking = useTranslations("Booking");
  const { bind, onSubmit, pending, done, alert } = useAccountForm(
    { reference: "" },
    ({ reference }) => addBooking(reference),
    { reference: "reference" },
    { clear: true },
  );
  return (
    <form noValidate onSubmit={onSubmit} className={accountCard}>
      <h2 className="text-xl leading-snug">{t("claimTitle")}</h2>
      <p className="mt-1 mb-4 text-sm leading-relaxed text-muted-foreground">{t("claimText")}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <TextField id="reference" label={tBooking("reference")} autoComplete="off" dir="ltr" placeholder="SL-XXXXXXXX" {...bind("reference")} />
        </div>
        <button disabled={pending} className={`${outlineButton} sm:min-h-[4.375rem]`}>
          {t(pending ? "working" : "claimSubmit")}
        </button>
      </div>
      <div className="mt-2">
        <FormAlert>{alert}</FormAlert>
        {done && <Done>{t("claimDone")}</Done>}
      </div>
    </form>
  );
}

export function SignOutButton() {
  const t = useTranslations("Account");
  const [pending, startTransition] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => startTransition(() => signOut())} className={`${outlineButton} w-full`}>
      <LogOut className="h-4 w-4 rtl:-scale-x-100" />
      {t("logout")}
    </button>
  );
}
