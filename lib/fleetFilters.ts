import type { Service } from "@/content/services";
import type { Localized, Vehicle, VehicleGroup } from "@/lib/data/fleet";
import type { Locale } from "@/i18n/routing";

/** العربيات اللي الموقع بينصح بيها لكل خدمة */
export interface Recommendation {
  slug: string;
  name: Localized;
  icon: Service["icon"];
  vehicles: string[];
}

export interface Filters {
  /** slug الخدمة */
  service: string | null;
  group: VehicleGroup | null;
  budget: [number, number] | null;
}
export const noFilters: Filters = { service: null, group: null, budget: null };
export const activeCount = (filters: Filters) => Object.values(filters).filter(Boolean).length;

export type Sort = "featured" | "name" | "priceAsc" | "priceDesc";

export function filterFleet(vehicles: Vehicle[], filters: Filters, recommendations: Recommendation[]): Vehicle[] {
  const { service, group, budget } = filters;
  const recommended = recommendations.find((item) => item.slug === service)?.vehicles;
  return vehicles.filter(
    ({ slug, group: vehicleGroup, priceFrom }) =>
      (!recommended || recommended.includes(slug)) &&
      (!group || vehicleGroup === group) &&
      (!budget || (priceFrom !== null && priceFrom >= budget[0] && priceFrom <= budget[1])),
  );
}

export function sortFleet(vehicles: Vehicle[], sort: Sort, locale: Locale): Vehicle[] {
  if (sort === "featured") return vehicles;
  if (sort === "name") return vehicles.toSorted((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
  // اللي من غير سعر دايمًا في الآخر
  const direction = sort === "priceAsc" ? 1 : -1;
  return vehicles.toSorted((a, b) => {
    if (a.priceFrom === null || b.priceFrom === null) return Number(a.priceFrom === null) - Number(b.priceFrom === null);
    return (a.priceFrom - b.priceFrom) * direction;
  });
}
