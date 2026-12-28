"use client";

import { useTranslations } from "next-intl";
import { Luggage, Minus, Plus, Users } from "lucide-react";
import { toDigits } from "@/lib/booking/validate";

const MAX = 500;
const variants = {
  panel: {
    row: "min-h-14 rounded-2xl border bg-muted px-4 py-2",
    label: "font-medium",
    button: "h-9 w-9 bg-card hover:border-gold hover:bg-gold hover:text-night",
    icon: "h-4 w-4",
    value: "text-base",
  },
  row: {
    row: "py-3",
    label: "text-foreground/85",
    button: "h-8 w-8 text-muted-foreground hover:bg-muted",
    icon: "h-3.5 w-3.5",
    value: "text-sm",
  },
};
const buttonClass =
  "flex items-center justify-center rounded-full border border-border transition-colors disabled:pointer-events-none disabled:opacity-35";

export function CounterField({
  id,
  kind,
  value,
  onChange,
  error,
  variant = "panel",
}: {
  id: string;
  kind: "passengers" | "luggage";
  value: number;
  onChange: (value: number) => void;
  error?: string;
  /** panel: في صفحة الحجز. row: صف جوه قائمة الركاب */
  variant?: keyof typeof variants;
}) {
  const styles = variants[variant];
  const t = useTranslations("Booking");
  const label = t(kind);
  const min = kind === "passengers" ? 1 : 0;
  const Icon = kind === "passengers" ? Users : Luggage;

  return (
    <div className="min-w-0 flex-1">
      <div
        className={`flex items-center justify-between gap-2 ${styles.row} ${
          error ? "border-destructive" : "border-transparent"
        }`}
      >
        <label htmlFor={id} className={`flex min-w-0 items-center gap-2.5 text-sm ${styles.label}`}>
          <Icon className="h-4 w-4 shrink-0 text-brand" />
          {label}
        </label>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={t("decrease", { field: label })}
            disabled={value <= min}
            onClick={() => onChange(value - 1)}
            className={`${buttonClass} ${styles.button}`}
          >
            <Minus className={styles.icon} />
          </button>
          <input
            id={id}
            inputMode="numeric"
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange(Math.min(MAX, Math.max(min, Number(toDigits(event.target.value)))))}
            className={`w-9 bg-transparent text-center font-bold outline-none focus-visible:underline ${styles.value}`}
          />
          <button
            type="button"
            aria-label={t("increase", { field: label })}
            disabled={value >= MAX}
            onClick={() => onChange(value + 1)}
            className={`${buttonClass} ${styles.button}`}
          >
            <Plus className={styles.icon} />
          </button>
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
