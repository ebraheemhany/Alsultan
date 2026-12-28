import {
  isAirportTrip,
  type BookingRequest,
  type MapPoint,
  type TripType,
} from "./types";

type TripPart = Pick<BookingRequest, "tripType" | "pickup" | "dropoff">;

/**
 * تغيير نوع الرحلة مع نقل المطار للخانة الصح: من المطار بيبقى الانطلاق،
 * وإلى المطار بيبقى الوجهة، وباقي الأنواع المطار بيتشال منها.
 */
export function changeTripType(
  { pickup, dropoff }: Omit<TripPart, "tripType">,
  tripType: TripType,
  airports: MapPoint[],
): TripPart {
  // بالإحداثيات مش بالاسم، عشان المطار يفضل متعرف عليه لو اللغة اتغيرت
  const findAirport = (place: TripPart["pickup"]) =>
    airports.find(({ lat, lng }) => lat === place?.lat && lng === place?.lng);
  const isAirport = (place: TripPart["pickup"]) => Boolean(findAirport(place));

  if (!isAirportTrip(tripType)) {
    return {
      tripType,
      pickup: isAirport(pickup) ? null : pickup,
      dropoff: isAirport(dropoff) ? null : dropoff,
    };
  }

  const places = [pickup, dropoff];
  const airport = findAirport(pickup) ?? findAirport(dropoff) ?? airports[0];
  const other = places.find((place) => place && !isAirport(place)) ?? null;
  return tripType === "fromAirport"
    ? { tripType, pickup: airport, dropoff: other }
    : { tripType, pickup: other, dropoff: airport };
}

/** في رحلات المطار التبديل بيقلب النوع نفسه، فالمطار بيفضل في خانته الصح */
export function swapPlaces({ tripType, pickup, dropoff }: TripPart, airports: MapPoint[]): TripPart {
  if (!isAirportTrip(tripType)) return { tripType, pickup: dropoff, dropoff: pickup };
  return changeTripType({ pickup, dropoff }, tripType === "fromAirport" ? "toAirport" : "fromAirport", airports);
}
