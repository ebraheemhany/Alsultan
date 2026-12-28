"use client";

import { useState } from "react";
import { ar, de, enGB, es, pl, ru, uk } from "react-day-picker/locale";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cairoNow } from "@/lib/booking/validate";
import { asLocale } from "@/lib/seo";
import { formatDate, formatShortDate, fromDateKey, toDateKey } from "@/lib/format";
import { controlClassFor, Field, type FieldVariant } from "./Field";
import { cellAnchor } from "./picker";

const calendarLocales = { ar, en: enGB, ru, de, es, uk, pl };

export function DateField({
  id,
  label,
  value,
  onChange,
  min,
  error,
  variant,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** أول يوم متاح، والافتراضي النهارده في القاهرة */
  min?: string;
  error?: string;
  variant: Extract<FieldVariant, "bar" | "panel">;
  placeholder?: string;
}) {
  const t = useTranslations("Booking");
  const locale = asLocale(useLocale());
  const [open, setOpen] = useState(false);
  const selected = value ? fromDateKey(value) : undefined;
  const today = cairoNow().slice(0, 10);
  const first = min || today;
  const firstDay = fromDateKey(first);

  const isBar = variant === "bar";
  const icon = (
    <CalendarDays className={`shrink-0 text-brand ${isBar ? "h-5 w-5" : "h-4 w-4"}`} />
  );

  return (
    <Field id={id} label={label} error={error} icon={icon} variant={variant}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          aria-labelledby={`${id}-label ${id}`}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={Boolean(error)}
          className={`${controlClassFor(variant)} `}
        >
          {!isBar && icon}
          <span className={`${isBar ? "min-w-0 wrap-break-word" : "truncate"} ${value ? "" : "font-medium text-muted-foreground"}`}>
            {value ? (isBar ? formatShortDate : formatDate)(value, locale) : (placeholder ?? t("chooseDate"))}
          </span>
        </PopoverTrigger>
        <PopoverContent className="w-auto bg-card p-0" align="start" anchor={cellAnchor(id)}>
          <Calendar
            mode="single"
            locale={calendarLocales[locale]}
            dir={locale === "ar" ? "rtl" : "ltr"}
            selected={selected}
            defaultMonth={selected ?? (first < today ? fromDateKey(today) : firstDay)}
            disabled={{ before: firstDay }}
            onSelect={(date) => {
              if (!date) return;
              onChange(toDateKey(date));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
