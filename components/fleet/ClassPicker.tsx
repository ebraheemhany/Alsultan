"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import type { VehicleGroup } from "@/lib/data/fleet";

const options: (VehicleGroup | null)[] = [null, "luxury", "suv", "group"];

/** العربية اللي بتمثل كل فئة، من public/image/cutout */
const covers: Record<VehicleGroup, string> = {
  luxury: "mercedes-maybach",
  suv: "jetour-t2",
  group: "coaster",
};

interface ClassPickerProps {
  value: VehicleGroup | null;
  onChange: (group: VehicleGroup | null) => void;
  /** عدد العربيات اللي هتظهر لو الفئة دي اتختارت مع باقي الفلاتر */
  countFor: (group: VehicleGroup | null) => number;
  className?: string;
}

export function ClassPicker({ value, onChange, countFor, className = "" }: ClassPickerProps) {
  const t = useTranslations("Fleet");
  return (
    <div role="group" aria-label={t("carClass")} className={`grid gap-3 ${className}`}>
      {options.map((group) => {
        const isActive = value === group;
        const count = countFor(group);
        return (
          <button
            key={group ?? "all"}
            type="button"
            aria-pressed={isActive}
            disabled={count === 0 && !isActive}
            onClick={() => onChange(group)}
            className={`group/class relative flex flex-col overflow-hidden rounded-2xl border text-start transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
              isActive
                ? "border-primary bg-primary/10 ring-1 ring-primary"
                : "border-border bg-secondary enabled:hover:border-primary/60"
            }`}
          >
            <span aria-hidden="true" className="relative block h-24 w-full overflow-hidden">
              <span
                className={`absolute top-5 left-1/2 aspect-square w-24 -translate-x-1/2 rounded-full bg-linear-to-b from-[#f0cf8c] to-gold transition-opacity duration-300 dark:from-[#b98f45] dark:to-[#7d5a22] ${
                  isActive ? "opacity-100" : "opacity-35 group-enabled/class:group-hover/class:opacity-70"
                }`}
              />
              {group ? (
                <Cover slug={covers[group]} className="inset-x-0 mx-auto w-[min(9rem,88%)]" />
              ) : (
                <>
                  <Cover slug={covers.group} className="left-1/2 w-[min(7rem,62%)] -translate-x-[82%]" />
                  <Cover slug={covers.suv} className="left-1/2 w-[min(6rem,54%)] -translate-x-[8%]" />
                  <Cover slug={covers.luxury} className="left-1/2 w-[min(7rem,66%)] -translate-x-1/2" />
                </>
              )}
            </span>
            <span className="flex w-full flex-1 items-center justify-between gap-2 border-t border-border/70 px-3.5 py-3">
              <span className={`text-sm leading-snug font-semibold ${isActive ? "text-brand" : ""}`}>
                {t(`groups.${group ?? "all"}`)}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
            </span>
            {isActive && (
              <span className="absolute top-2.5 inset-e-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Cover({ slug, className }: { slug: string; className: string }) {
  return (
    <Image
      src={`/image/cutout/${slug}.webp`}
      alt=""
      width={1280}
      height={751}
      sizes="160px"
      className={`absolute bottom-1.5 h-auto max-w-none ${className}`}
    />
  );
}
