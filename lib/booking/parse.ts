import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { CURRENCIES } from "@/lib/currencies";
import { BOOKING_SOURCES, isReference, type BookingSubmission } from "./stored";
import { isTripType, type BookingRequest, type Place } from "./types";
import { latinDigits } from "./validate";

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null;

class Invalid extends Error {}

function text(value: unknown, max: number): string {
  if (typeof value !== "string" || value.length > max) throw new Invalid();
  return value.trim();
}
function matching(value: unknown, pattern: RegExp): string {
  const result = text(value, 10);
  if (result && !pattern.test(result)) throw new Invalid();
  return result;
}
function count(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) throw new Invalid();
  return value;
}
function numberIn(value: unknown, limit: number): number {
  if (typeof value !== "number" || !(Math.abs(value) <= limit)) throw new Invalid();
  return value;
}
function place(value: unknown): Place | null {
  if (value === null) return null;
  if (!isObject(value)) throw new Invalid();
  const address = text(value.address, 500);
  if (!address) return null;
  if (value.lat === undefined && value.lng === undefined) return { address };
  return { address, lat: numberIn(value.lat, 90), lng: numberIn(value.lng, 180) };
}

const datePattern = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseRequest(value: unknown): BookingRequest {
  if (!isObject(value) || !isTripType(value.tripType) || typeof value.roundTrip !== "boolean") throw new Invalid();
  return {
    tripType: value.tripType,
    pickup: place(value.pickup),
    dropoff: place(value.dropoff),
    distanceKm: value.distanceKm === null ? null : numberIn(value.distanceKm, 20000),
    date: matching(value.date, datePattern),
    time: matching(value.time, timePattern),
    roundTrip: value.roundTrip,
    returnDate: matching(value.returnDate, datePattern),
    returnTime: matching(value.returnTime, timePattern),
    flightNumber: text(value.flightNumber, 100),
    passengers: count(value.passengers, 1, 500),
    luggage: count(value.luggage, 0, 500),
    vehicle: text(value.vehicle, 100),
    name: text(value.name, 100),
    phone: latinDigits(text(value.phone, 100)),
    extraPhone: latinDigits(text(value.extraPhone, 100)),
    notes: text(value.notes, 800),
  };
}

/** null لو فيها حاجة غلط */
export function parseBooking(value: unknown): BookingRequest | null {
  try {
    return parseRequest(value);
  } catch (error) {
    if (error instanceof Invalid) return null;
    throw error;
  }
}

/** بيتأكد من شكل البيانات اللي جاية من المتصفح. null لو فيها حاجة غلط */
export function parseSubmission(value: unknown): BookingSubmission | null {
  if (!isObject(value) || !isReference(value.reference)) return null;
  const source = BOOKING_SOURCES.find((item) => item === value.source);
  const currency = CURRENCIES.find((item) => item === value.currency);
  if (!source || !currency || !hasLocale(routing.locales, value.locale)) return null;
  const booking = parseBooking(value.booking);
  return booking && { reference: value.reference, source, currency, locale: value.locale, booking };
}
