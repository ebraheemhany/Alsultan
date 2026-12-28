"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { Link, usePathname } from "@/i18n/navigation";
import { languages } from "@/lib/languages";
import type { ServiceLink } from "@/lib/data/services";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";
import { SEAL } from "./Brand";
import { SocialLinks } from "./SocialLinks";
import ThemeToggle from "./ThemeToggle";

const companyLinks = [
  { key: "fleet", href: "/fleet" },
  { key: "booking", href: "/booking" },
  { key: "about", href: "/about-us" },
  { key: "contact", href: "/contact-us" },
] as const;
const legalLinks = [
  { key: "terms", href: "/terms-conditions" },
  { key: "privacy", href: "/privacy-policy" },
  { key: "credits", href: "/credits" },
] as const;

const linkClass = "text-white/75 transition-colors hover:text-gold";

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="text-lg font-semibold text-gold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </div>
  );
}

export function Footer({ services }: { services: ServiceLink[] }) {
  const { phone, phoneHref, whatsappUrl } = useSite();
  const t = useTranslations("Footer");
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const tContact = useTranslations("Contact");
  const locale = asLocale(useLocale());
  const pathname = usePathname();

  return (
    <footer className="relative overflow-clip bg-night text-white print:hidden dark:bg-[#05141a]">
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-b from-gold/20 to-gold/5 bg-clip-text text-center leading-[1.15] font-semibold whitespace-nowrap text-transparent select-none ${
          locale === "ar"
            ? "font-heading text-[clamp(8rem,27vw,25rem)]"
            : "font-display text-[clamp(7rem,23vw,22rem)]"
        }`}
      >
        {locale === "ar" ? "السلطان" : "Al Sultan"}
      </p>
      <div className="container-page relative pt-10 pb-8 md:pt-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-3xl font-heading text-3xl leading-tight font-semibold text-balance lg:text-5xl rtl:leading-[1.35]">
            {tCommon("slogan")}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappUrl(tCommon("whatsappGeneral"))}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2.5 rounded-full bg-gold px-7 font-semibold text-night transition-opacity hover:opacity-90"
            >
              <FaWhatsapp className="h-5 w-5" />
              {tCommon("chat")}
            </a>
            <a
              href={phoneHref}
              className="flex min-h-12 items-center gap-2.5 rounded-full border border-white/25 px-6 font-semibold transition-colors hover:border-gold hover:text-gold"
            >
              <Phone className="h-4 w-4" />
              <span dir="ltr">{phone}</span>
            </a>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/10 pt-8 lg:grid-cols-[1.8fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-start gap-4">
              <Image src={SEAL} alt="" width={80} height={80} className="shrink-0" />
              <p className="max-w-sm text-sm leading-relaxed text-white/75">{t("description")}</p>
            </div>
            <div className="mt-4">
              <SocialLinks />
            </div>
          </div>
          <FooterColumn title={tNav("services")}>
            {services.map(({ slug, name }) => (
              <li key={slug}>
                <Link href={`/${slug}`} className={linkClass}>
                  {name[locale]}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title={t("company")}>
            {companyLinks.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className={linkClass}>
                  {tNav(key)}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title={tContact("title")} className="col-span-2 lg:col-span-1">
            <li className="flex items-center gap-2.5 text-white/75">
              <MapPin className="h-4 w-4 shrink-0" />
              {tContact("address")}
            </li>
          </FooterColumn>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <nav aria-label={tCommon("language")} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {languages.map(({ value: code, name: label }) => (
              <Link
                key={code}
                href={pathname}
                locale={code}
                lang={code}
                aria-current={code === locale ? "true" : undefined}
                className={code === locale ? "font-semibold text-gold" : linkClass}
              >
                {label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-white/75 max-lg:pb-12">
          <p>
            © {new Date().getFullYear()} {tCommon("brand")}. {t("rights")}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {legalLinks.map(({ key, href }) => (
              <Link key={key} href={href} className={linkClass}>
                {tNav(key)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
