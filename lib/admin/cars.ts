import "server-only";
import { cache } from "react";
import { defaultVehicles } from "@/content/fleet";
import type { BookingRequest } from "@/lib/booking/types";
import { suggestedCar } from "@/lib/booking/suggestedCar";
import { getVehicleItems } from "@/lib/data/fleet";
import { cutoutUrl } from "./images";

/** صورة عربية من غير خلفية للمشاهد، واتجاه مقدمتها */
export interface Car {
  src: string;
  facesRight: boolean;
}

const getCars = cache(async () => {
  const originals = new Set(defaultVehicles.map(({ slug }) => slug));
  const cars = new Map<string, Car>();
  // الأصلية الأول، عشان الحجز القديم لعربية اتحذفت يفضل ليه صورة
  for (const vehicle of [...defaultVehicles, ...(await getVehicleItems()).map(({ data }) => data)]) {
    const src = cutoutUrl(vehicle, originals.has(vehicle.slug));
    if (src) cars.set(vehicle.slug, { src, facesRight: vehicle.facesRight });
  }
  return cars;
});

/** عربية الحجز، ولو العميل ما اختارش فالمقترحة لنوع رحلته */
export async function carFor({ vehicle, tripType }: Pick<BookingRequest, "vehicle" | "tripType">): Promise<Car> {
  const cars = await getCars();
  const suggested = suggestedCar[tripType];
  return cars.get(vehicle) ?? cars.get(suggested) ?? { src: `/image/cutout/${suggested}.webp`, facesRight: false };
}
