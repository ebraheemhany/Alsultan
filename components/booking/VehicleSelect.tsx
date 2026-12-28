"use client";

import { Select } from "@base-ui/react/select";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { VehicleCutout } from "@/components/fleet/VehicleImage";
import type { Vehicle } from "@/lib/data/fleet";
import { asLocale } from "@/lib/seo";
import { controlClassFor, type FieldVariant } from "./Field";
import { cellAnchor } from "./picker";

const groups = ["luxury", "suv", "group"] as const;

function Thumb({ slug, className }: { slug: string; className: string }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center ${className}`}>
      {slug ? (
        <VehicleCutout slug={slug} alt="" sizes="96px" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15">
          <Sparkles className="h-4 w-4 text-brand" />
        </span>
      )}
    </span>
  );
}

function Option({ slug, name, detail }: { slug: string; name: string; detail: string }) {
  return (
    <Select.Item
      value={slug}
      className="flex cursor-pointer items-center gap-4 rounded-lg border border-transparent px-3 py-2 text-start outline-none data-highlighted:bg-muted data-selected:border-primary data-selected:bg-primary/15"
    >
      <Thumb slug={slug} className="h-12 w-16 sm:w-20" />
      <span className="min-w-0 flex-1">
        <Select.ItemText className="block font-bold">{name}</Select.ItemText>
        <span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span>
      </span>
      <Select.ItemIndicator>
        <Check className="h-4 w-4 text-brand" />
      </Select.ItemIndicator>
    </Select.Item>
  );
}

/** اختيار العربية بصورتها. القيمة الفاضية = "رشحوا لي الأنسب" */
export function VehicleSelect({
  id,
  vehicles,
  value,
  onChange,
  variant = "panel",
}: {
  id: string;
  vehicles: Vehicle[];
  value: string;
  onChange: (slug: string) => void;
  /** bar: الاسم بس، لأن العربية نفسها ظاهرة في المشهد فوقه */
  variant?: Extract<FieldVariant, "bar" | "panel">;
}) {
  const t = useTranslations("Booking");
  const tFleet = useTranslations("Fleet");
  const locale = asLocale(useLocale());
  const selected = vehicles.find(({ slug }) => slug === value);
  const name = selected?.name[locale] ?? t("anyVehicle");

  return (
    <Select.Root value={selected?.slug ?? ""} onValueChange={(next) => onChange(next ?? "")} modal={false}>
      <Select.Trigger
        id={id}
        aria-labelledby={`${id}-label ${id}`}
        className={`${controlClassFor(variant)} cursor-pointer ${variant === "panel" ? "py-1.5" : ""}`}
      >
        {variant === "bar" ? (
          <span className="min-w-0 wrap-break-word">{name}</span>
        ) : (
          <>
            <Thumb slug={selected?.slug ?? ""} className={selected ? "h-10 w-16" : "h-10 w-9"} />
            <span className="min-w-0 flex-1 leading-snug font-medium">{name}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </>
        )}
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          anchor={cellAnchor(id)}
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
          collisionPadding={{ top: 88, bottom: 8, left: 8, right: 8 }}
          className="isolate z-40"
        >
          <Select.Popup className="max-h-[min(27rem,var(--available-height))] w-(--anchor-width) min-w-72 origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-2xl bg-card text-sm text-foreground shadow-xl ring-1 ring-foreground/10 dark:ring-foreground/20 outline-hidden duration-100 [scrollbar-width:thin] data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Select.List className="p-2">
              <Option slug="" name={t("anyVehicle")} detail={t("anyVehicleHint")} />
              {groups.map((group) => (
                <Select.Group key={group} className="mt-2 border-t border-border pt-2">
                  <Select.GroupLabel className="px-3 py-1.5 text-xs font-bold text-brand">
                    {tFleet(`groups.${group}`)}
                  </Select.GroupLabel>
                  {vehicles
                    .filter((vehicle) => vehicle.group === group)
                    .map(({ slug, name, category }) => (
                      <Option key={slug} slug={slug} name={name[locale]} detail={category[locale]} />
                    ))}
                </Select.Group>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
