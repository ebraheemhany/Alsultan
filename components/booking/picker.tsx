"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";

/** شكل كل القوايم اللي بتفتح من خانات الحجز */
export const pickerClass =
  "max-h-(--available-height) max-w-(--available-width) gap-0 overflow-y-auto border-border dark:ring-foreground/20 bg-card p-0 text-foreground";

export const pickerRowClass =
  "flex w-full items-center gap-3 px-4 py-3 text-start text-sm text-foreground/85 transition-colors hover:bg-muted disabled:opacity-50";

export const pickerRowActiveClass = "bg-primary/15 font-bold text-brand hover:bg-primary/20";

/** القائمة بتتحاذى مع الخانة كلها، مش مع الكلام اللي جواها */
export const cellAnchor = (id: string) => () => {
  const trigger = document.getElementById(id);
  return trigger?.closest("[data-field-cell]") ?? trigger;
};

export function PickerHeader({ title, onClose }: { title: React.ReactNode; onClose: () => void }) {
  const t = useTranslations("Common");
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
      <div className="text-sm font-bold">{title}</div>
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="-m-2 rounded-lg p-2 text-muted-foreground transition-colors hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
