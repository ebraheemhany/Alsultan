import type { Localized } from "@/lib/data/fleet";

export interface Destination {
  /** بيظهر في الرابط: /booking?to=alexandria */
  slug: string;
  name: Localized;
  tagline: Localized;
  /** اسم صورة من public/image/dest أو رابط صورة مرفوعة */
  image: string;
  lat: number;
  lng: number;
}

export const defaultDestinations: Destination[] = [
  { slug: "alexandria", image: "alexandria", name: {
    ar: "الإسكندرية",
    en: "Alexandria",
    ru: "Александрия",
    de: "Alexandria",
    es: "Alejandría",
    uk: "Александрія",
    pl: "Aleksandria",
  }, tagline: {
    ar: "من بابك إلى الكورنيش",
    en: "From your door to the corniche",
    ru: "От вашей двери до набережной",
    de: "Von Ihrer Haustür bis zur Corniche",
    es: "De su puerta a la Corniche",
    uk: "Від ваших дверей до набережної",
    pl: "Spod drzwi na nadmorską promenadę",
  }, lat: 31.2001, lng: 29.9187 },
  { slug: "north-coast", image: "north-coast", name: {
    ar: "الساحل الشمالي",
    en: "North Coast",
    ru: "Северное побережье",
    de: "Nordküste",
    es: "Costa Norte",
    uk: "Північне узбережжя",
    pl: "Wybrzeże Północne",
  }, tagline: {
    ar: "ابدأ الإجازة من الطريق",
    en: "The holiday starts on the road",
    ru: "Отпуск начинается в дороге",
    de: "Der Urlaub beginnt schon unterwegs",
    es: "Las vacaciones empiezan en el camino",
    uk: "Відпустка починається вже в дорозі",
    pl: "Wakacje zaczynają się już w drodze",
  }, lat: 30.8206, lng: 28.9434 },
  { slug: "sharm", image: "sharm", name: {
    ar: "شرم الشيخ",
    en: "Sharm El Sheikh",
    ru: "Шарм-эль-Шейх",
    de: "Sharm El-Sheikh",
    es: "Sharm el-Sheikh",
    uk: "Шарм-еш-Шейх",
    pl: "Szarm el-Szejk",
  }, tagline: {
    ar: "سفر مريح حتى باب الفندق",
    en: "A comfortable ride to the hotel door",
    ru: "С комфортом до дверей отеля",
    de: "Komfortabel bis vor die Hoteltür",
    es: "Un viaje cómodo hasta la puerta del hotel",
    uk: "Комфортна поїздка до дверей готелю",
    pl: "Wygodna podróż pod drzwi hotelu",
  }, lat: 27.9158, lng: 34.33 },
  { slug: "hurghada", image: "hurghada", name: {
    ar: "الغردقة",
    en: "Hurghada",
    ru: "Хургада",
    de: "Hurghada",
    es: "Hurghada",
    uk: "Хургада",
    pl: "Hurghada",
  }, tagline: {
    ar: "البحر الأحمر مع سائقك الخاص",
    en: "The Red Sea with your own driver",
    ru: "К Красному морю с личным водителем",
    de: "Ans Rote Meer mit eigenem Chauffeur",
    es: "El mar Rojo con su propio chófer",
    uk: "Червоне море з особистим водієм",
    pl: "Morze Czerwone z własnym kierowcą",
  }, lat: 27.2579, lng: 33.8116 },
  { slug: "cairo", image: "cairo", name: {
    ar: "القاهرة",
    en: "Cairo",
    ru: "Каир",
    de: "Kairo",
    es: "El Cairo",
    uk: "Каїр",
    pl: "Kair",
  }, tagline: {
    ar: "المطار والمشاوير داخل المدينة",
    en: "Airport runs and trips around the city",
    ru: "Аэропорт и поездки по городу",
    de: "Flughafentransfers und Stadtfahrten",
    es: "Traslados al aeropuerto y trayectos por la ciudad",
    uk: "Трансфери до аеропорту й поїздки містом",
    pl: "Lotnisko i przejazdy po mieście",
  }, lat: 30.0444, lng: 31.2357 },
  { slug: "luxor", image: "luxor", name: {
    ar: "الأقصر",
    en: "Luxor",
    ru: "Луксор",
    de: "Luxor",
    es: "Luxor",
    uk: "Луксор",
    pl: "Luksor",
  }, tagline: {
    ar: "رحلة إلى المعابد بسيارة تنتظرك",
    en: "To the temples in a car that waits for you",
    ru: "К храмам на автомобиле, который вас подождёт",
    de: "Zu den Tempeln mit einem Wagen, der auf Sie wartet",
    es: "A los templos en un coche que le espera",
    uk: "До храмів на автомобілі, який на вас зачекає",
    pl: "Do świątyń samochodem, który na Państwa czeka",
  }, lat: 25.6872, lng: 32.6396 },
  { slug: "aswan", image: "aswan", name: {
    ar: "أسوان",
    en: "Aswan",
    ru: "Асуан",
    de: "Assuan",
    es: "Asuán",
    uk: "Асуан",
    pl: "Asuan",
  }, tagline: {
    ar: "جنوبًا حتى النيل في أسوان",
    en: "South, all the way to the Nile at Aswan",
    ru: "На юг, до самого Нила в Асуане",
    de: "Immer nach Süden, bis zum Nil bei Assuan",
    es: "Hacia el sur, hasta el Nilo en Asuán",
    uk: "На південь, аж до Нілу в Асуані",
    pl: "Na południe, aż nad Nil w Asuanie",
  }, lat: 24.0889, lng: 32.8998 },
];
