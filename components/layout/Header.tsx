"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CarFront, Globe, House, Info, Menu, Phone, UserRound, X } from "lucide-react";
import { serviceIcons } from "@/components/serviceIcons";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { useCurrency } from "@/lib/currency";
import type { ServiceLink } from "@/lib/data/services";
import { languageOf } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { SEAL, Shield } from "./Brand";
import { LanguageCurrencyDialog } from "./LanguageCurrencyDialog";
import { SocialLinks } from "./SocialLinks";

/** الصفحات اللي بتبدأ بصورة كبيرة: الهيدر بيركب فوقها بشكل الدرع */
const heroPages = ["/", "/fleet", "/about-us", "/contact-us"];

const subscribeToScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

export function Header({ services }: { services: ServiceLink[] }) {
  const t = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const currency = useCurrency();
  const close = () => setOpen(false);
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 40,
    () => false,
  );
  const hasHero = heroPages.includes(pathname) || services.some(({ slug }) => pathname === `/${slug}`);
  const showShield = hasHero && !scrolled;

  const navLinks = [
    { href: "/fleet", label: t("fleet") },
    ...services
      .filter(({ inNav }) => inNav)
      .map(({ slug, shortName }) => ({ href: `/${slug}`, label: shortName[locale] })),
  ];
  const menuLinks = [
    { href: "/", label: t("home"), icon: House },
    { href: "/fleet", label: t("fleet"), icon: CarFront },
    ...services.map(({ slug, name, icon }) => ({
      href: `/${slug}`,
      label: name[locale],
      icon: serviceIcons[icon],
    })),
    { href: "/about-us", label: t("about"), icon: Info },
    { href: "/contact-us", label: t("contact"), icon: Phone },
    { href: "/account", label: t("account"), icon: UserRound },
  ];
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const languageCode = languageOf(locale).code;
  const preferencesButton = (className: string, iconClass: string) => (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${t("preferences")}: ${languageCode} · ${currency}`}
      onClick={() => {
        close();
        setPreferencesOpen(true);
      }}
      className={className}
    >
      <Globe className={iconClass} />
      <span dir="ltr">
        {languageCode} · {currency}
      </span>
    </button>
  );

  return (
    <header className={`sticky top-0 z-40 bg-night text-white print:hidden ${hasHero ? "-mb-20" : ""}`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {tCommon("skip")}
      </a>

      <Shield
        className={`origin-top transition duration-500 ${showShield ? "" : "scale-y-0 opacity-0"}`}
        shieldClass="hidden xl:block"
      />

      {/* العربية بتمشي على الخط مع التمرير */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-x-clip transition-opacity duration-300 ${
          showShield ? "opacity-0" : ""
        }`}
      >
        <div className="border-b-2 border-dashed border-gold/35" />
        <div className="page-road absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold rtl:origin-right" />
        <div className="page-car absolute inset-x-0 bottom-0 [--dir:1] motion-reduce:hidden rtl:[--dir:-1]">
          <Image
            src="/image/cutout/wedding-limousine.webp"
            alt=""
            width={44}
            height={26}
            className="h-auto w-11 rtl:-scale-x-100"
          />
        </div>
      </div>

      <div className="container-page relative flex h-20 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[5rem]">
        <Link
          href="/"
          aria-label={tCommon("brand")}
          className="flex shrink-0 items-center gap-2.5 lg:order-2 lg:h-full lg:gap-3"
        >
          <span aria-hidden="true" className="hidden w-32 text-end font-heading text-3xl font-semibold lg:block lg:max-xl:w-26 lg:max-xl:text-2xl">
            السلطان
          </span>
          <span className="block h-12 w-12 lg:h-20 lg:w-16 xl:w-26">
            <Image
              src={SEAL}
              alt=""
              width={104}
              height={104}
              loading="eager"
              className={`h-full w-full origin-top object-contain transition-transform duration-500 lg:mt-2 lg:h-16 xl:h-26 ${
                showShield ? "" : "xl:scale-[0.62]"
              }`}
            />
          </span>
          <span
            aria-hidden="true"
            dir="ltr"
            className="font-display text-xl font-semibold whitespace-nowrap max-[360px]:hidden sm:text-2xl lg:w-32 lg:text-start lg:text-[1.7rem] lg:max-xl:w-26 lg:max-xl:text-2xl rtl:lg:text-end"
          >
            Al Sultan
          </span>
        </Link>

        <nav className="-ms-3 hidden h-full items-center whitespace-nowrap lg:order-1 lg:flex xl:gap-3">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`relative flex h-11 items-center px-3 font-semibold lg:max-xl:not-rtl:px-2 lg:max-xl:not-rtl:text-sm transition-colors after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-center after:rounded-full after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 xl:text-lg ${
                isActive(href) ? "text-gold after:scale-x-100" : "after:scale-x-0"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 lg:order-3 lg:justify-self-end">
          {preferencesButton(
            "hidden h-10 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors hover:bg-current/10 sm:flex",
            "h-4 w-4",
          )}
          <Link
            href="/account"
            aria-label={t("account")}
            title={t("account")}
            aria-current={isActive("/account") ? "page" : undefined}
            className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-current/10 sm:flex ${
              isActive("/account") ? "text-gold" : ""
            }`}
          >
            <UserRound className="h-5 w-5" />
          </Link>
          <Link
            href="/booking"
            className="flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold whitespace-nowrap lg:max-xl:px-4 text-primary-foreground transition-colors hover:bg-primary/85 max-[400px]:px-3 max-[400px]:text-xs"
          >
            {tCommon("bookNow")}
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label={tCommon("menu")}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-current transition-colors hover:bg-current/10"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            {/* القائمة بتفتح من نفس ناحية الزرار */}
            <SheetContent
              side={locale === "ar" ? "left" : "right"}
              showCloseButton={false}
              className="w-[min(24rem,88vw)] gap-0 overflow-y-auto border-white/10 bg-night p-0 text-white"
            >
              <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
                <SheetTitle className="flex items-center gap-2.5 font-display text-xl font-semibold whitespace-nowrap text-white sm:text-2xl">
                  <Image src={SEAL} alt="" width={48} height={48} />
                  <span dir="ltr">Al Sultan</span>
                </SheetTitle>
                <button
                  type="button"
                  onClick={close}
                  aria-label={tCommon("close")}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col px-6 py-4">
                {menuLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={close}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={`flex min-h-16 items-center gap-4 border-b border-white/10 font-heading text-xl font-semibold transition-colors hover:text-gold ${
                      isActive(href) ? "text-gold" : ""
                    }`}
                  >
                    <Icon className="h-5 w-5 text-gold" />
                    {label}
                  </Link>
                ))}
                {preferencesButton(
                  "flex min-h-16 items-center gap-4 font-medium transition-colors hover:text-gold",
                  "h-5 w-5 text-gold",
                )}
              </nav>
              <div className="mt-auto flex justify-center p-6 text-white/75">
                <SocialLinks />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <LanguageCurrencyDialog open={preferencesOpen} onOpenChange={setPreferencesOpen} />
    </header>
  );
}
