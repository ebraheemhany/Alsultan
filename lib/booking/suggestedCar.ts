import type { TripType } from "./types";

/** العربية اللي في المشهد لحد ما العميل يختار، من المقترح لنوع الرحلة */
export const suggestedCar: Record<TripType, string> = {
  fromAirport: "mercedes-e200",
  toAirport: "mercedes-e200",
  city: "hyundai-tucson",
  intercity: "chery-tiggo-8",
  wedding: "wedding-limousine",
  business: "mercedes-maybach",
};
