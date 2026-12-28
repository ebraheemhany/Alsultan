import type { Locale } from "@/i18n/routing";
import type { Localized } from "./fleet";
import type { MapPoint } from "@/lib/booking/types";

const airports: { name: Localized; lat: number; lng: number }[] = [
  { name: {
    ar: "مطار القاهرة الدولي",
    en: "Cairo International Airport",
    ru: "Международный аэропорт Каира",
    de: "Internationaler Flughafen Kairo",
    es: "Aeropuerto Internacional de El Cairo",
    uk: "Міжнародний аеропорт Каїра",
    pl: "Międzynarodowe lotnisko w Kairze",
  }, lat: 30.1219, lng: 31.4056 },
  { name: {
    ar: "مطار برج العرب",
    en: "Borg El Arab Airport",
    ru: "Аэропорт Борг-эль-Араб",
    de: "Flughafen Borg El-Arab",
    es: "Aeropuerto de Borg El Arab",
    uk: "Аеропорт Борг-ель-Араб",
    pl: "Lotnisko Borg El Arab",
  }, lat: 30.9177, lng: 29.6964 },
  { name: {
    ar: "مطار الغردقة الدولي",
    en: "Hurghada International Airport",
    ru: "Международный аэропорт Хургады",
    de: "Internationaler Flughafen Hurghada",
    es: "Aeropuerto Internacional de Hurghada",
    uk: "Міжнародний аеропорт Хургади",
    pl: "Międzynarodowe lotnisko w Hurghadzie",
  }, lat: 27.1783, lng: 33.7994 },
  { name: {
    ar: "مطار شرم الشيخ الدولي",
    en: "Sharm El Sheikh International Airport",
    ru: "Международный аэропорт Шарм-эль-Шейха",
    de: "Internationaler Flughafen Sharm El-Sheikh",
    es: "Aeropuerto Internacional de Sharm el-Sheikh",
    uk: "Міжнародний аеропорт Шарм-еш-Шейха",
    pl: "Międzynarodowe lotnisko w Szarm el-Szejk",
  }, lat: 27.9773, lng: 34.395 },
  { name: {
    ar: "مطار العلمين الدولي",
    en: "El Alamein International Airport",
    ru: "Международный аэропорт Эль-Аламейна",
    de: "Internationaler Flughafen El Alamein",
    es: "Aeropuerto Internacional de El Alamein",
    uk: "Міжнародний аеропорт Ель-Аламейна",
    pl: "Międzynarodowe lotnisko w El Alamein",
  }, lat: 30.9245, lng: 28.4614 },
  { name: {
    ar: "مطار مرسى مطروح",
    en: "Marsa Matrouh Airport",
    ru: "Аэропорт Мерса-Матруха",
    de: "Flughafen Marsa Matruh",
    es: "Aeropuerto de Marsa Matruh",
    uk: "Аеропорт Марса-Матруха",
    pl: "Lotnisko Marsa Matruh",
  }, lat: 31.33, lng: 27.2178 },
];

export const airportPoints = (locale: Locale): MapPoint[] =>
  airports.map(({ name, lat, lng }) => ({ address: name[locale], lat, lng }));
