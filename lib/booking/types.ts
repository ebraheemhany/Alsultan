export interface MapPoint {
  address: string;
  lat: number;
  lng: number;
}

/** العميل ممكن يكتب العنوان بإيده من غير ما يحدده على الخريطة */
export type Place = { address: string } & (
  | { lat: number; lng: number }
  | { lat?: undefined; lng?: undefined }
);

export const TRIP_TYPES = [
  "fromAirport",
  "toAirport",
  "city",
  "intercity",
  "wedding",
  "business",
] as const;
export type TripType = (typeof TRIP_TYPES)[number];

/** طلب الحجز زي ما العميل كتبه */
export interface BookingRequest {
  tripType: TripType;
  pickup: Place | null;
  dropoff: Place | null;
  /** المسافة التقريبية من الخريطة، لو المكانين متحددين عليها */
  distanceKm: number | null;
  /** YYYY-MM-DD بتوقيت القاهرة */
  date: string;
  /** HH:mm بتوقيت القاهرة */
  time: string;
  roundTrip: boolean;
  returnDate: string;
  returnTime: string;
  flightNumber: string;
  passengers: number;
  luggage: number;
  /** slug العربية، أو "" لو العميل سايب الاختيار للشركة */
  vehicle: string;
  name: string;
  phone: string;
  extraPhone: string;
  notes: string;
}

export const emptyBooking: BookingRequest = {
  tripType: "fromAirport",
  pickup: null,
  dropoff: null,
  distanceKm: null,
  date: "",
  time: "",
  roundTrip: false,
  returnDate: "",
  returnTime: "",
  flightNumber: "",
  passengers: 1,
  luggage: 0,
  vehicle: "",
  name: "",
  phone: "",
  extraPhone: "",
  notes: "",
};

export const isTripType = (value: unknown): value is TripType =>
  TRIP_TYPES.includes(value as TripType);

export const isAirportTrip = (type: TripType) =>
  type === "fromAirport" || type === "toAirport";

export const hasCoordinates = (place: Place | null): place is MapPoint =>
  place?.lat !== undefined;
