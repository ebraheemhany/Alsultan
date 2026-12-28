/**
 * حجوزات وهمية لتجربة لوحة التحكم على الجهاز.
 *
 *   node --no-warnings scripts/seed-demo.mjs         يضيفها (ولو موجودة يجددها بمواعيد النهارده)
 *   node --no-warnings scripts/seed-demo.mjs clear   يمسحها
 *
 * بيكتب في .data/alsultan.db بس، ومابيقراش DATABASE_URL، فمستحيل يلمس قاعدة الموقع المنشور.
 * كل حجز وهمي رقمه بيبدأ بـ SL-TEST، والمسح بيشيل دول بس.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { defaultVehicles } from "../content/fleet.ts";
import { toDigits, cairoNow } from "../lib/booking/validate.ts";
import { emptyBooking } from "../lib/booking/types.ts";
import { airportPoints } from "../lib/data/airports.ts";

const PREFIX = "SL-TEST";
const AUTHOR = "مدير تجريبي";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const now = Date.now();

const file = path.join(import.meta.dirname, "..", ".data", "alsultan.db");
if (!existsSync(file)) {
  console.error("قاعدة البيانات لسه ماتعملتش. شغّل npm run dev وافتح /admin مرة، وبعدها شغّل السكريبت.");
  process.exit(1);
}

// ---------- الأماكن ----------

const [cairoAirport, borgAirport, hurghadaAirport, sharmAirport, alameinAirport] = [0, 1, 2, 3, 4].map(
  (index) => (locale) => airportPoints(locale)[index],
);
/** العنوان بالعربي للموقع العربي، وبالإنجليزي لأي لغة تانية */
const spot = (ar, en, lat, lng) => (locale) => ({ address: locale === "ar" ? ar : en, lat, lng });
/** عنوان مكتوب بالإيد من غير مكان على الخريطة */
const typed = (address) => () => ({ address });

const zamalek = spot("شارع 26 يوليو، الزمالك، القاهرة", "26th of July Street, Zamalek, Cairo", 30.0609, 31.2197);
const maadi = spot("شارع 9، المعادي، القاهرة", "Road 9, Maadi, Cairo", 29.9602, 31.2569);
const newCairo = spot("شارع التسعين الشمالي، التجمع الخامس، القاهرة الجديدة", "North 90th Street, New Cairo, Cairo", 30.0283, 31.4913);
const nasrCity = spot("شارع عباس العقاد، مدينة نصر، القاهرة", "Abbas El Akkad Street, Nasr City, Cairo", 30.0626, 31.3371);
const heliopolis = spot("ميدان الكوربة، مصر الجديدة، القاهرة", "Korba Square, Heliopolis, Cairo", 30.0911, 31.3225);
const zayed = spot("محور 26 يوليو، الشيخ زايد، الجيزة", "26th of July Corridor, Sheikh Zayed, Giza", 30.0444, 30.9833);
const october = spot("ميدان الحصري، 6 أكتوبر، الجيزة", "El Hosary Square, 6th of October City, Giza", 29.9737, 30.9446);
const pyramids = spot("شارع الهرم، نزلة السمان، الجيزة", "Al Haram Street, Giza Pyramids, Giza", 29.9792, 31.1342);
const downtown = spot("ميدان التحرير، وسط البلد، القاهرة", "Tahrir Square, Downtown, Cairo", 30.0444, 31.2357);
const capital = spot("الحي الحكومي، العاصمة الإدارية الجديدة", "Government District, New Administrative Capital", 30.0131, 31.7306);
const alexandria = spot("طريق الكورنيش، سان ستيفانو، الإسكندرية", "Corniche Road, San Stefano, Alexandria", 31.2453, 29.9674);
const northCoast = spot("مراسي، سيدي عبد الرحمن، الساحل الشمالي", "Marassi, Sidi Abdel Rahman, North Coast", 30.9729, 28.7436);
const sokhna = spot("طريق العين السخنة، السويس", "Ain Sokhna Road, Suez", 29.6004, 32.3167);
const gouna = spot("مارينا أبو تيج، الجونة، البحر الأحمر", "Abu Tig Marina, El Gouna, Red Sea", 27.4025, 33.6753);
const hurghada = spot("شارع الشيراتون، السقالة، الغردقة", "Sheraton Road, Sakala, Hurghada", 27.2292, 33.8412);
const sharm = spot("خليج نعمة، شرم الشيخ، جنوب سيناء", "Naama Bay, Sharm El Sheikh, South Sinai", 27.9098, 34.3289);
const luxor = spot("كورنيش النيل، الأقصر", "Nile Corniche, Luxor", 25.6989, 32.6391);
const mansoura = spot("شارع الجمهورية، المنصورة، الدقهلية", "El Gomhoria Street, Mansoura, Dakahlia", 31.0409, 31.3785);

/** تقريب لمسافة الطريق من المسافة المباشرة */
function roadKm(from, to) {
  if (from.lat === undefined || to.lat === undefined) return null;
  const rad = Math.PI / 180;
  const x = (to.lng - from.lng) * rad * Math.cos(((from.lat + to.lat) / 2) * rad);
  const y = (to.lat - from.lat) * rad;
  return Math.max(1, Math.round(Math.hypot(x, y) * 6371 * 1.3));
}

// ---------- الأرقام ----------

// أرقام مش شغالة عند أي شركة، عشان زرار واتساب أو الاتصال مايوصلش لشخص حقيقي
const egypt = (n) => `019000000${String(n).padStart(2, "0")}`;
const phones = {
  us: "+1 202 555 0143",
  us2: "+1 202 555 0178",
  uk: "+44 7700 900127",
  de: "+49 000 0000001",
  ru: "+7 000 000 00 01",
  es: "+34 000 000 001",
  uk2: "+380 00 000 0001",
  pl: "+48 000 000 001",
  sa: "+966 00 000 0001",
};

const drivers = [
  "محمود (تجريبي)، 01900000091، ط ص ر 1234",
  "أشرف (تجريبي)، 01900000092، ن ل م 5678",
  "سامح (تجريبي)، 01900000093، ق و ع 9012",
];

// ---------- المواعيد ----------

/** بعد كام دقيقة من دلوقتي (بالسالب للي فات)، لأقرب 5 دقايق */
const inMinutes = (minutes) => {
  const at = Math.round((now + minutes * MINUTE) / (5 * MINUTE)) * 5 * MINUTE;
  const [date, time] = cairoNow(new Date(at)).split(" ");
  return { at, date, time };
};
/** بعد كام يوم، الساعة كذا بتوقيت القاهرة */
const onDay = (days, time) => {
  const date = cairoNow(new Date(now + days * DAY)).slice(0, 10);
  const minutes = (value) => Date.parse(`${value.replace(" ", "T")}:00Z`) / MINUTE;
  return { at: now + (minutes(`${date} ${time}`) - minutes(cairoNow(new Date(now)))) * MINUTE, date, time };
};
const back = (days, time) => {
  const { date } = onDay(days, time);
  return { roundTrip: true, returnDate: date, returnTime: time };
};

// ---------- الحجوزات المكتوبة بالإيد: كل حالة محتاجة تتجرب ----------

const bookings = [
  // تنتظر ردك
  { status: "new", ago: 4, trip: onDay(1, "09:30"), tripType: "fromAirport", from: cairoAirport, to: newCairo, vehicle: "mercedes-e200", name: "كريم عادل", phone: egypt(1), flightNumber: "MS 986", passengers: 2, luggage: 3 },
  { status: "new", ago: 38, trip: inMinutes(300), tripType: "city", from: maadi, to: zamalek, name: "نورهان سامي", phone: egypt(2), passengers: 1, notes: "محتاجة العربية تستناني ساعة وترجعني." },
  { status: "new", ago: 95, trip: onDay(4, "05:15"), tripType: "toAirport", from: zayed, to: cairoAirport, vehicle: "mg-g50", name: "Emma Collins", phone: phones.uk, locale: "en", currency: "USD", flightNumber: "BA 154", passengers: 5, luggage: 6, notes: "We need two child seats, please." },
  { status: "new", ago: 170, trip: onDay(9, "19:00"), tripType: "wedding", from: heliopolis, to: newCairo, vehicle: "wedding-limousine", name: "أحمد ومريم", phone: egypt(3), extraPhone: egypt(4), passengers: 2, notes: "تزيين ورد أبيض وشرايط دهبي.\nالزفة هتبدأ من البيت الساعة 7 بالظبط.\nمحتاجين العربية لحد نص الليل." },
  { status: "new", source: "whatsapp", ago: 260, trip: onDay(2, "14:00"), tripType: "intercity", from: nasrCity, to: alexandria, vehicle: "hyundai-tucson", passengers: 3, luggage: 2 },
  { status: "new", ago: 9 * 60, trip: onDay(12, "08:00"), tripType: "business", from: downtown, to: capital, vehicle: "bus-50", name: "شركة النور التجريبية", phone: egypt(5), passengers: 45, notes: "مؤتمر يوم كامل، محتاجين فاتورة ضريبية.", ...back(12, "18:30") },
  { status: "new", ago: 26 * 60, trip: onDay(6, "23:45"), tripType: "fromAirport", from: hurghadaAirport, to: gouna, name: "Иван Петров", phone: phones.ru, locale: "ru", currency: "EUR", flightNumber: "SU 728", passengers: 4, luggage: 4 },
  // اتنسى: محدش رد عليه ومعاده عدى
  { status: "new", ago: 3 * 24 * 60, trip: onDay(-1, "16:00"), tripType: "city", from: october, to: downtown, vehicle: "jac-j7", name: "هشام فوزي", phone: egypt(6), passengers: 2 },

  // اتبعت له السعر
  { status: "quoted", price: 1450, trip: onDay(1, "18:30"), tripType: "toAirport", from: heliopolis, to: cairoAirport, vehicle: "hyundai-tucson", name: "سلمى إبراهيم", phone: egypt(7), flightNumber: "SV 306", passengers: 2, luggage: 4 },
  { status: "quoted", price: 6800, trip: onDay(5, "07:00"), tripType: "intercity", from: newCairo, to: northCoast, vehicle: "chery-tiggo-8", name: "طارق منصور", phone: egypt(8), passengers: 5, luggage: 5, note: "طلب خصم 10%، مستني رد الإدارة.", ...back(8, "16:00") },
  { status: "quoted", price: 9500, trip: onDay(15, "20:00"), tripType: "wedding", from: maadi, to: pyramids, vehicle: "mercedes-g-class", name: "عمر وليلى", phone: egypt(9), passengers: 2 },
  { status: "quoted", price: 2200, trip: onDay(3, "11:00"), tripType: "city", from: pyramids, to: downtown, vehicle: "toyota-hiace", name: "Lucía Fernández", phone: phones.es, locale: "es", currency: "EUR", passengers: 9, luggage: 0, notes: "Tour de día completo con paradas." },
  { status: "quoted", price: 12500, trip: onDay(20, "06:00"), tripType: "intercity", from: downtown, to: luxor, vehicle: "coaster", name: "Anna Kowalska", phone: phones.pl, locale: "pl", currency: "USD", passengers: 18, luggage: 18 },
  { status: "quoted", source: "whatsapp", price: 900, trip: onDay(2, "21:15"), tripType: "city", from: zamalek, to: nasrCity, name: "ياسر", phone: egypt(10), passengers: 1 },

  // مؤكد
  { status: "confirmed", price: 1800, driver: drivers[0], trip: inMinutes(85), tripType: "fromAirport", from: cairoAirport, to: zayed, vehicle: "mercedes-maybach", name: "عبد الله القحطاني", phone: phones.sa, currency: "SAR", flightNumber: "SV 301", passengers: 2, luggage: 5, notes: "استقبال بلوحة اسم في صالة الوصول." },
  { status: "confirmed", price: 750, trip: inMinutes(190), tripType: "city", from: nasrCity, to: maadi, vehicle: "kaiyi-x7", name: "منى رشدي", phone: egypt(11), passengers: 3 },
  { status: "confirmed", price: 1300, driver: drivers[1], trip: onDay(1, "04:00"), tripType: "toAirport", from: maadi, to: cairoAirport, vehicle: "southeast-s07", name: "Michael Brown", phone: phones.us, locale: "en", currency: "USD", flightNumber: "MS 777", passengers: 3, luggage: 3 },
  { status: "confirmed", price: 3500, driver: drivers[2], trip: onDay(1, "13:00"), tripType: "business", from: zamalek, to: capital, vehicle: "mercedes-e200", name: "داليا الشناوي", phone: egypt(12), passengers: 1, ...back(1, "17:30") },
  { status: "confirmed", price: 5200, driver: drivers[0], trip: onDay(3, "10:00"), tripType: "intercity", from: october, to: sokhna, vehicle: "jetour-t2", name: "محمد عبد الرحمن عبد العزيز عبد السلام المنشاوي (اسم طويل للتجربة)", phone: egypt(13), passengers: 4, luggage: 3, ...back(5, "15:00") },
  { status: "confirmed", price: null, trip: onDay(6, "12:00"), tripType: "city", from: typed("جنب صيدلية التجربة، قدام المدرسة، تاني عمارة على اليمين بعد الإشارة، شارع جانبي متفرع من الشارع الرئيسي، حي تجريبي"), to: downtown, vehicle: "hyundai-tucson", name: "أم يوسف", phone: egypt(14), passengers: 4, note: "السعر لسه بيتحدد لأن العنوان مش على الخريطة." },
  { status: "confirmed", price: 2600, driver: drivers[1], trip: onDay(10, "15:20"), tripType: "fromAirport", from: sharmAirport, to: sharm, vehicle: "toyota-hiace", name: "Familie Becker", phone: phones.de, locale: "de", currency: "EUR", flightNumber: "LH 584", passengers: 8, luggage: 10 },
  { status: "confirmed", price: 14000, driver: drivers[2], trip: onDay(40, "18:00"), tripType: "wedding", from: alexandria, to: northCoast, vehicle: "wedding-limousine", name: "يوسف وهنا", phone: egypt(15), passengers: 2 },
  // مؤكد ومعاده عدى: بيظهر في "رحلات انتهى موعدها"
  { status: "confirmed", price: 1100, driver: drivers[0], trip: inMinutes(-200), tripType: "city", from: heliopolis, to: october, vehicle: "jac-j7", name: "رامي نبيل", phone: egypt(16), passengers: 2 },
  { status: "confirmed", price: 4300, driver: drivers[1], trip: onDay(-1, "09:00"), tripType: "intercity", from: newCairo, to: mansoura, vehicle: "chery-tiggo-8", name: "إيمان جلال", phone: egypt(17), passengers: 4, luggage: 2 },
  { status: "confirmed", price: 1650, trip: onDay(-2, "22:30"), tripType: "fromAirport", from: borgAirport, to: alexandria, vehicle: "hyundai-tucson", name: "Олена Шевченко", phone: phones.uk2, locale: "uk", currency: "USD", flightNumber: "PC 623", passengers: 2, luggage: 2 },

  // ملغي
  { status: "cancelled", trip: onDay(2, "10:00"), tripType: "city", from: zayed, to: october, name: "تامر حلمي", phone: egypt(18), passengers: 1, note: "العميل لغى قبل ما نبعت السعر." },
  { status: "cancelled", price: 7200, trip: onDay(7, "08:30"), tripType: "intercity", from: maadi, to: hurghada, vehicle: "mg-g50", name: "John Miller", phone: phones.us2, locale: "en", currency: "USD", passengers: 6, luggage: 6, note: "السعر أعلى من ميزانيته." },
  { status: "cancelled", price: 1500, driver: drivers[2], trip: onDay(-4, "17:00"), tripType: "toAirport", from: newCairo, to: cairoAirport, vehicle: "mercedes-e200", name: "شريف وجدي", phone: egypt(19), flightNumber: "EK 928", passengers: 1, luggage: 2, note: "الطيارة اتأجلت." },
  { status: "cancelled", source: "whatsapp", trip: onDay(-9, "12:00"), tripType: "city", from: downtown, to: pyramids, passengers: 2 },
];

// ---------- أرشيف رحلات مكتملة، عشان الصفحات والبحث والفترات ----------

const pastTrips = [
  { tripType: "fromAirport", from: cairoAirport, to: nasrCity, vehicle: "hyundai-tucson", price: 1200, time: "02:40", flightNumber: "MS 912", luggage: 3 },
  { tripType: "city", from: zamalek, to: newCairo, vehicle: "jac-j7", price: 800, time: "10:15" },
  { tripType: "intercity", from: heliopolis, to: alexandria, vehicle: "chery-tiggo-8", price: 4200, time: "08:00", luggage: 2 },
  { tripType: "business", from: maadi, to: capital, vehicle: "mercedes-e200", price: 3300, time: "09:00" },
  { tripType: "toAirport", from: october, to: cairoAirport, vehicle: "kaiyi-x7", price: 1600, time: "17:45", flightNumber: "QR 1302", luggage: 4 },
  { tripType: "wedding", from: nasrCity, to: pyramids, vehicle: "mercedes-maybach", price: 11000, time: "19:30" },
  { tripType: "fromAirport", from: alameinAirport, to: northCoast, vehicle: "mg-g50", price: 2400, time: "13:20", flightNumber: "MS 3002", luggage: 5 },
];
const pastNames = ["حسام فتحي", "رنا شوقي", "وليد زكي", "هبة لطفي", "مازن صبري", "دينا كامل", "باسم رؤوف", "غادة نصار", "أيمن سعيد"];

for (let index = 0; index < 30; index++) {
  const { time, ...trip } = pastTrips[index % pastTrips.length];
  bookings.push({
    ...trip,
    status: "completed",
    trip: onDay(-1 - index * 2, time),
    price: trip.price + (index % 4) * 50,
    driver: drivers[index % drivers.length],
    name: pastNames[index % pastNames.length],
    phone: egypt(30 + (index % pastNames.length)),
    passengers: 1 + (index % 4),
  });
}

// في الآخر عشان أرقام الحجوزات اللي فوق ماتتغيرش
bookings.push(
  // الذهاب فات والعودة بكرة: لازم تظهر في رحلات الغد، ومش في "رحلات انتهى موعدها"
  { status: "confirmed", price: 5600, driver: drivers[1], trip: onDay(-2, "09:00"), tripType: "intercity", from: heliopolis, to: sokhna, vehicle: "kaiyi-x7", name: "نادر عزت", phone: egypt(20), passengers: 4, luggage: 3, ...back(1, "16:30") },
  // اتبعت له السعر وماردش لحد ما المعاد عدى
  { status: "quoted", price: 1250, trip: onDay(-1, "20:00"), tripType: "city", from: october, to: zamalek, vehicle: "hyundai-tucson", name: "لبنى حافظ", phone: egypt(21), passengers: 2 },
);

// ---------- التحويل لصفوف ----------

const statusLabels = { new: "جديد", quoted: "تم إرسال السعر", confirmed: "مؤكد", completed: "مكتمل", cancelled: "ملغي" };
const vehicleNames = new Map(defaultVehicles.map(({ slug, name }) => [slug, name.ar]));
/** نفس whatsappNumber في lib/admin/customer.ts، وهو اللي بيجمع حجوزات العميل في ملف واحد */
const customerOf = (phone) => {
  const digits = toDigits(phone).replace(/^00/, "");
  return /^(20)?01\d{9}$/.test(digits) ? `2${digits.slice(-11)}` : digits;
};
const iso = (at) => new Date(Math.min(at, now)).toISOString();

/** خطوات المتابعة بنفس صيغة سجل التغييرات في app/admin/actions.ts */
function history({ status, price = null, driver = "", note = "", trip }, createdAt) {
  const steps = [];
  let current = "new";
  const move = (next, at, ...extra) => {
    steps.push({ at, text: `الحالة: ${statusLabels[current]} ← ${statusLabels[next]}` }, ...extra.filter(Boolean).map((text) => ({ at, text })));
    current = next;
  };
  if (status === "new") return steps;
  if (price !== null) move("quoted", createdAt + 25 * MINUTE, `السعر: ${price.toLocaleString("en-US")} جنيه`);
  if (status === "confirmed" || status === "completed" || driver) {
    move("confirmed", createdAt + 3 * HOUR, driver && `السائق: ${driver}`);
  }
  if (note) steps.push({ at: createdAt + 4 * HOUR, text: "تعديل الملاحظات" });
  if (status === "completed") move("completed", trip.at + 4 * HOUR);
  if (status === "cancelled") move("cancelled", createdAt + 5 * HOUR);
  return steps;
}

function toStatements(item, index) {
  const { status, source = "site", locale = "ar", currency = "EGP", ago, trip, from, to, price = null, driver = "", note = "", ...rest } = item;
  // رقم ثابت لكل حجز، بالأرقام المسموحة في isReference (من 2 لـ 9)
  const reference = PREFIX + [...index.toString(8).padStart(4, "0")].map((digit) => Number(digit) + 2).join("");
  const createdAt = ago === undefined ? Math.min(trip.at - 2 * DAY, now - 8 * HOUR) - (index % 7) * 13 * MINUTE : now - ago * MINUTE;
  const pickup = from(locale);
  const dropoff = to(locale);
  const booking = { ...emptyBooking, ...rest, pickup, dropoff, distanceKm: roadKm(pickup, dropoff), date: trip.date, time: trip.time };
  const steps = history(item, createdAt);
  // نفس نص البحث اللي بيعمله lib/booking/store.ts
  const search = [reference, booking.name, booking.phone, toDigits(booking.phone), toDigits(booking.extraPhone), pickup.address, dropoff.address, booking.flightNumber]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return [
    {
      sql: `INSERT INTO bookings (reference, created_at, updated_at, status, trip_at, search, vehicle_name, price, driver, note, data)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        reference, iso(createdAt), iso(steps.at(-1)?.at ?? createdAt), status, `${booking.date} ${booking.time}`, search,
        vehicleNames.get(booking.vehicle) ?? "", price, driver, note,
        JSON.stringify({ reference, source, currency, locale, booking }),
      ],
    },
    ...(hasCustomers ? [{ sql: "UPDATE bookings SET customer = ? WHERE reference = ?", args: [customerOf(booking.phone), reference] }] : []),
    ...steps.map(({ at, text }) => ({
      sql: "INSERT INTO booking_events (reference, at, author, text) VALUES (?, ?, ?, ?)",
      args: [reference, iso(at), AUTHOR, text],
    })),
  ];
}

// ---------- التنفيذ ----------

const clearing = process.argv[2] === "clear";
const db = createClient({ url: `file:${file.replaceAll("\\", "/")}` });
await db.execute("PRAGMA busy_timeout = 5000");
// لو العمود لسه ماتضافش، lib/db.ts هيضيفه ويملاه أول ما السيرفر يشتغل
const hasCustomers = (await db.execute("PRAGMA table_info(bookings)")).rows.some(({ name }) => name === "customer");
await db.batch(
  [
    { sql: "DELETE FROM booking_events WHERE reference LIKE ?", args: [`${PREFIX}%`] },
    { sql: "DELETE FROM bookings WHERE reference LIKE ?", args: [`${PREFIX}%`] },
    ...(clearing ? [] : bookings.flatMap(toStatements)),
  ],
  "write",
);
console.log(clearing ? "الحجوزات الوهمية اتمسحت." : `اتضاف ${bookings.length} حجز وهمي. افتح /admin`);
db.close();
