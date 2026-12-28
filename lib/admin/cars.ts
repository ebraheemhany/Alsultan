import "server-only";
import { cache } from "react";
import { defaultVehicles } from "@/content/fleet";
import { routing } from "@/i18n/routing";
import type { StoredBooking } from "@/lib/booking/stored";
import type { BookingRequest } from "@/lib/booking/types";
import { suggestedCar } from "@/lib/booking/suggestedCar";
import { getVehicleItems, type Localized, type Vehicle } from "@/lib/data/fleet";
import { fillLocales } from "@/lib/data/items";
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

/** اختيارات فورم الحجز: كل العربيات حتى المخفية من الموقع، ومعاها عربية الحجز لو اتحذفت من الأسطول */
export async function vehicleChoices(record?: StoredBooking | null): Promise<Vehicle[]> {
  const vehicles = (await getVehicleItems()).map(({ data }) => fillLocales(data));
  const slug = record?.booking.vehicle;
  if (!slug || vehicles.some((vehicle) => vehicle.slug === slug)) return vehicles;
  const text = (value: string) => Object.fromEntries(routing.locales.map((locale) => [locale, value])) as Localized;
  const deleted: Vehicle = {
    slug,
    name: text(record.vehicleName),
    category: text("لم تعد في الأسطول"),
    description: text(""),
    group: "luxury",
    seats: null,
    luggage: null,
    year: null,
    priceFrom: null,
    images: [],
    cutout: "",
    facesRight: false,
  };
  return [...vehicles, deleted];
}

/** عربية الحجز، ولو العميل ما اختارش فالمقترحة لنوع رحلته */
export async function carFor({ vehicle, tripType }: Pick<BookingRequest, "vehicle" | "tripType">): Promise<Car> {
  const cars = await getCars();
  const suggested = suggestedCar[tripType];
  return cars.get(vehicle) ?? cars.get(suggested) ?? { src: `/image/cutout/${suggested}.webp`, facesRight: false };
}
