import { cache } from "react";
import { defaultVehicles } from "@/content/fleet";
import type { Locale } from "@/i18n/routing";
import { fillLocales, getItems } from "./items";

export type Localized = Record<Locale, string>;
export type VehicleGroup = "luxury" | "suv" | "group";

export interface Vehicle {
  slug: string;
  name: Localized;
  category: Localized;
  description: Localized;
  group: VehicleGroup;
  /** null = العميل لسه ما أكدش الرقم، فمش بيظهر في الموقع */
  seats: number | null;
  luggage: number | null;
  year: number | null;
  /** السعر "يبدأ من" بالجنيه. null = "السعر حسب الرحلة" */
  priceFrom: number | null;
  /** الصور الحقيقية. طول ما هي فاضية بتظهر الصورة التوضيحية من public/image/cars */
  images: string[];
  /** رابط صورة من غير خلفية مرفوعة من الداشبورد. "" = public/image/cutout/{slug}.webp */
  cutout: string;
  /** وش العربية في الصورة ناحية اليمين، عشان تدخل الطريق ماشية لقدام */
  facesRight: boolean;
}

export const getVehicleItems = () => getItems("vehicles", defaultVehicles);

/** كل الصفحات بتاخد العربيات الظاهرة من هنا بس */
export const getFleet = cache(async (): Promise<Vehicle[]> =>
  (await getVehicleItems()).filter(({ published }) => published).map(({ data }) => fillLocales(data)),
);

export async function getVehicle(slug: string): Promise<Vehicle | null> {
  return (await getFleet()).find((vehicle) => vehicle.slug === slug) ?? null;
}
