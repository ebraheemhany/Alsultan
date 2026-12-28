import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaWhatsapp } from "react-icons/fa6";
import { ActivateForm } from "@/components/account/AccessForm";
import { AccountShell } from "@/components/account/AccountShell";
import { getAccount, lastContact, readLink } from "@/lib/account/store";
import { getSite } from "@/lib/data/site";
import type { LocaleParams } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });
  // الرابط فيه كود الدخول، فمايتبعتش لأي موقع تاني
  return { title: t("activateTitle"), robots: { index: false }, referrer: "no-referrer" };
}

interface ActivatePageProps extends LocaleParams {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** الصفحة اللي بيفتحها رابط واتساب. فتحها مابيستهلكش الرابط، لأن واتساب نفسه بيفتحه للمعاينة */
export default async function ActivatePage({ params, searchParams }: ActivatePageProps) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("Account");
  const { token } = await searchParams;
  const phone = typeof token === "string" ? await readLink(token) : null;
  if (typeof token !== "string" || !phone) {
    const { whatsapp } = await getSite();
    return (
      <AccountShell title={t("expiredTitle")} lead={t("expiredText")}>
        <a
          href={whatsappLink(whatsapp, t("forgotMessage"))}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto flex min-h-13 w-fit items-center gap-2.5 rounded-full bg-gold px-7 font-semibold text-night transition-opacity hover:opacity-90"
        >
          <FaWhatsapp className="h-5 w-5 shrink-0" />
          {t("verifyButton")}
        </a>
      </AccountShell>
    );
  }
  const name = (await getAccount(phone))?.name ?? (await lastContact(phone))?.name ?? "";
  return (
    <AccountShell title={t("activateTitle")} lead={t("activateLead")}>
      <ActivateForm token={token} name={name} />
    </AccountShell>
  );
}
