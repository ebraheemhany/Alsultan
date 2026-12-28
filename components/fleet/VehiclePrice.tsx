"use client";

import { useTranslations } from "next-intl";
import { useMoney } from "@/lib/currency";

/** "يبدأ من" بعملة العميل، أو "حسب تفاصيل الرحلة" لو مفيش سعر */
export function VehiclePrice({ priceFrom }: { priceFrom: number | null }) {
  const t = useTranslations("Fleet");
  const money = useMoney();
  return priceFrom ? t("priceFrom", { price: money(priceFrom) }) : t("priceOnRequest");
}
