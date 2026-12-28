"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { PickerHeader } from "@/components/booking/picker";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CURRENCIES, setCurrency, useCurrency, type Currency } from "@/lib/currency";
import { languages } from "@/lib/languages";
import { asLocale } from "@/lib/seo";

const symbols: Record<Currency, string> = { EGP: "E£", USD: "$", SAR: "SR", EUR: "€" };

/** اختيار اللغة والعملة. الاختيار بيتطبق لما العميل يضغط حفظ */
export function LanguageCurrencyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] max-w-[min(32rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden rounded-2xl bg-card p-0"
      >
        <Choices onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Choices({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Preferences");
  const router = useRouter();
  const pathname = usePathname();
  const locale = asLocale(useLocale());
  const [language, setLanguage] = useState<Locale>(locale);
  const savedCurrency = useCurrency();
  const [currency, chooseCurrency] = useState(savedCurrency);

  const save = () => {
    setCurrency(currency);
    onClose();
    if (language !== locale) {
      router.replace(`${pathname}${window.location.search}`, { locale: language, scroll: false });
    }
  };

  return (
    <>
      <PickerHeader
        title={<DialogTitle className="font-sans text-base font-bold">{t("title")}</DialogTitle>}
        onClose={onClose}
      />
      <div className="space-y-6 overflow-y-auto px-4 py-5 sm:px-5">
        <Group title={t("language")}>
          {languages.map(({ value, name, badge }) => (
            <Choice key={value} badge={badge} active={language === value} onClick={() => setLanguage(value)}>
              <span lang={value} className="text-sm font-bold">
                {name}
              </span>
            </Choice>
          ))}
        </Group>
        <Group title={t("currency")}>
          {CURRENCIES.map((value) => (
            <Choice key={value} badge={symbols[value]} active={currency === value} onClick={() => chooseCurrency(value)}>
              <span className="block text-xs text-muted-foreground">{t(`currencies.${value}`)}</span>
              <span className="block text-sm font-bold">{value}</span>
            </Choice>
          ))}
        </Group>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("note")}{" "}
          <a
            href="https://www.exchangerate-api.com"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap underline hover:text-foreground"
          >
            Rates By Exchange Rate API
          </a>
        </p>
      </div>
      <div className="flex shrink-0 gap-3 border-t border-border px-4 py-4 sm:px-5">
        <button
          type="button"
          onClick={save}
          className="h-11 flex-1 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t("save")}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-11 flex-1 rounded-lg border border-border text-sm font-medium transition-colors hover:bg-muted"
        >
          {t("cancel")}
        </button>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <p className="mb-3 text-sm font-medium text-muted-foreground">{title}</p>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function Choice({
  badge,
  active,
  onClick,
  children,
}: {
  badge: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-15 items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors sm:px-4 ${
        active ? "border-primary bg-primary/15" : "border-border hover:bg-muted"
      }`}
    >
      <span
        aria-hidden="true"
        dir="ltr"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-night font-sans text-xs font-bold text-gold"
      >
        {badge}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {active && <Check className="h-4 w-4 shrink-0 text-brand" />}
    </button>
  );
}
