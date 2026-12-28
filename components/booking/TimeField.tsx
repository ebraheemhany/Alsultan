"use client";

import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { controlClassFor, Field, type FieldVariant } from "./Field";
import { TimeWheelPicker } from "./TimeWheelPicker";

export function TimeField({
  id,
  label,
  value,
  onChange,
  error,
  variant,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  variant: Extract<FieldVariant, "bar" | "panel">;
  placeholder?: string;
}) {
  const t = useTranslations("Booking");
  const isBar = variant === "bar";
  const icon = <Clock className={`shrink-0 text-brand ${isBar ? "h-5 w-5" : "h-4 w-4"}`} />;

  return (
    <Field id={id} label={label} error={error} icon={icon} variant={variant}>
      <TimeWheelPicker
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? t("chooseTime")}
        icon={isBar ? undefined : icon}
        className={`${controlClassFor(variant)} ${value ? "" : "font-medium! text-muted-foreground!"}`}
        invalid={Boolean(error)}
      />
    </Field>
  );
}
