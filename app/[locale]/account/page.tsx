import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { AccessForm } from "@/components/account/AccessForm";
import { AccountShell } from "@/components/account/AccountShell";
import { ClaimForm, PasswordForm, ProfileForm, SignOutButton } from "@/components/account/ProfileForms";
import { Offers, Trips } from "@/components/account/Trips";
import { getAccountOffers, getAccountTrips } from "@/lib/account/store";
import { customerPhone } from "@/lib/admin/customer";
import { currentCustomer } from "@/lib/auth/customer";
import { isOpen, isReference } from "@/lib/booking/stored";
import { getSite } from "@/lib/data/site";
import { asLocale, buildMetadata, type LocaleParams } from "@/lib/seo";
import { whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });
  return {
    ...(await buildMetadata({ locale, path: "/account", title: t("metaTitle"), description: t("metaDescription") })),
    robots: { index: false },
  };
}

interface AccountPageProps extends LocaleParams {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** حساب العميل: عروضه وطلباته وبياناته. ومن غير دخول بتظهر خانات الدخول وفتح الحساب */
export default async function AccountPage({ params, searchParams }: AccountPageProps) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations("Account");
  const account = await currentCustomer();
  if (!account) {
    const { booking } = await searchParams;
    return (
      <AccountShell title={t("title")} lead={t("lead")}>
        <AccessForm reference={isReference(booking) ? booking : undefined} />
      </AccountShell>
    );
  }

  const [trips, offers, site] = await Promise.all([getAccountTrips(account, locale), getAccountOffers(account), getSite()]);
  // الأقرب معادًا الأول في المفتوح، والأحدث الأول في اللي فات
  const open = trips.filter(({ status }) => isOpen(status)).reverse();
  const past = trips.filter(({ status }) => !isOpen(status));
  const phone = customerPhone(account.phone);
  const { name, extraPhone, email, address, preferences } = account;

  return (
    <AccountShell title={t("welcome", { name })} lead={t("lead")}>
      {/* على الموبايل البيانات قبل الطلبات السابقة، عشان ماتستخباش تحت سجل طويل */}
      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr]">
        <div className="space-y-10">
          {!account.verified && (
            <section className="rounded-3xl border-2 border-dashed border-gold bg-gold/10 p-5 sm:p-6">
              <h2 className="flex items-start gap-3 text-xl leading-snug">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand" />
                {t("verifyTitle")}
              </h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t("verifyText")}</p>
              <a
                href={whatsappLink(site.whatsapp, t("verifyMessage", { phone }))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex min-h-12 w-fit items-center gap-2.5 rounded-full bg-gold px-6 font-semibold text-night transition-opacity hover:opacity-90"
              >
                <FaWhatsapp className="h-5 w-5 shrink-0" />
                {t("verifyButton")}
              </a>
            </section>
          )}
          {offers.length > 0 && (
            <Section title={t("offersTitle")}>
              <Offers offers={offers} />
            </Section>
          )}
          <Section title={t("openTitle")}>
            {open.length > 0 ? (
              <Trips trips={open} />
            ) : (
              <p className="rounded-3xl bg-secondary px-6 py-10 text-center text-muted-foreground">{t("openEmpty")}</p>
            )}
          </Section>
        </div>
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ProfileForm phone={phone} profile={{ name, extraPhone, email, address, preferences }} />
          <PasswordForm />
          <SignOutButton />
        </div>
        <div className="space-y-10">
          {past.length > 0 && (
            <Section title={t("pastTitle")}>
              <Trips trips={past} />
            </Section>
          )}
          {!account.verified && <ClaimForm />}
        </div>
      </div>
    </AccountShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-2xl leading-snug md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}
