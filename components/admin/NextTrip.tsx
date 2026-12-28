import Link from "next/link";
import { CircleAlert, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { carFor } from "@/lib/admin/cars";
import { whatsappNumber } from "@/lib/admin/customer";
import { statusLabels } from "@/lib/admin/labels";
import { shortPlace } from "@/lib/admin/place";
import { skyAt, untilTrip } from "@/lib/admin/time";
import { cairoNow } from "@/lib/booking/validate";
import type { StoredBooking } from "@/lib/booking/stored";
import { formatDate, formatTime } from "@/lib/format";
import { phoneHref, whatsappLink } from "@/lib/site";
import { Scene, SunCar } from "./Scene";
import { dayLabel } from "./Ticket";

const glassButton =
  "flex h-12 w-12 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-sm transition-colors hover:bg-white/20";

/** رأس النظرة العامة: الرحلة الجاية وعربيتها على الطريق، وتحتها باقي رحلات اليوم وبكرة */
export async function NextTrip({ name, trips }: { name: string; trips: StoredBooking[] }) {
  const [today, clock] = cairoNow().split(" ");
  const sky = skyAt(clock);
  const passed = ({ booking }: StoredBooking) => `${booking.date} ${booking.time}` < `${today} ${clock}`;
  const next = trips.find((trip) => !passed(trip) && trip.status !== "completed");
  const stops = trips.filter(({ booking }) => booking.date <= dayAfter(today));
  const car = await carFor(next?.booking ?? { vehicle: "mercedes-maybach", tripType: "business" });

  return (
    <Scene sky={sky} className="mb-10 [--ground:8.5rem] md:[--ground:9rem]">
      <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pt-5 text-sm text-white/85 md:px-9 md:pt-7">
        <span>أهلًا {name}</span>
        <span>{formatDate(today, "ar")}</span>
      </p>
      <div className="grid items-end gap-x-6 px-5 pt-5 md:grid-cols-[1fr_minmax(0,27rem)] md:px-9 md:pt-3">
        <div className="md:self-center md:pb-8">
          {next ? (
            <>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium text-gold">
                الرحلة القادمة
                <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-night">{untilTrip(next.booking.date, next.booking.time)}</span>
              </p>
              <h1 className="mt-2 text-4xl leading-snug md:text-5xl md:leading-snug">
                {dayLabel(next.booking.date)} {formatTime(next.booking.time, "ar")}
              </h1>
              <p className="mt-1 text-lg font-semibold">{next.booking.name || "طلب من واتساب"}</p>
              <p className="mt-1 leading-relaxed text-white/90">
                من {shortPlace(next.booking.pickup?.address)} إلى {shortPlace(next.booking.dropoff?.address)}
              </p>
              {(next.status !== "confirmed" || !next.driver) && (
                <p className="mt-3 flex w-fit items-center gap-2 rounded-full bg-night/70 px-3.5 py-1.5 text-sm">
                  <CircleAlert className="h-4 w-4 shrink-0 text-gold" />
                  {next.status !== "confirmed" ? `الحجز لم يُؤكد بعد: ${statusLabels[next.status]}` : "لم يُحدد السائق بعد"}
                </p>
              )}
              <div className="mt-5 flex items-center gap-2">
                <Link
                  href={`/admin/bookings/${next.reference}`}
                  className="flex h-12 items-center rounded-full bg-gold px-7 font-semibold text-night transition-colors hover:bg-[#e8c987]"
                >
                  فتح الحجز
                </Link>
                {next.booking.phone && (
                  <>
                    <a
                      href={whatsappLink(whatsappNumber(next.booking.phone), "")}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="واتساب العميل"
                      className={glassButton}
                    >
                      <FaWhatsapp className="h-5 w-5" />
                    </a>
                    <a href={phoneHref(next.booking.phone)} aria-label="الاتصال بالعميل" className={glassButton}>
                      <Phone className="h-5 w-5" />
                    </a>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-4xl leading-snug md:text-5xl md:leading-snug">الطريق مفتوح</h1>
              <p className="mt-2 max-w-md leading-relaxed text-white/90">
                لا توجد رحلات قادمة خلال 30 يومًا. أول حجز جديد يظهر هنا بسيارته وموعده.
              </p>
            </>
          )}
        </div>
        <SunCar car={car} sky={sky} className="mx-auto w-full max-w-72 translate-y-5 md:max-w-none md:translate-y-7" />
      </div>
      <Stops stops={stops} next={next} passed={passed} />
    </Scene>
  );
}

const dayAfter = (day: string) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

/** رحلات اليوم وبكرة محطات على الطريق بترتيب الموعد */
function Stops({ stops, next, passed }: { stops: StoredBooking[]; next?: StoredBooking; passed: (trip: StoredBooking) => boolean }) {
  return (
    <div className="relative h-(--ground)">
      <span aria-hidden="true" className="road absolute inset-x-0 top-[3.1rem]" />
      {stops.length === 0 ? (
        <p className="pt-17 text-center text-sm text-white/75">لا توجد رحلات اليوم أو غدًا.</p>
      ) : (
        <ol aria-label="رحلات اليوم وغدًا" className="flex h-full overflow-x-auto px-3 pt-10 [scrollbar-width:none] md:px-7">
          {stops.map((trip) => {
            const active = trip === next;
            const done = passed(trip) || trip.status === "completed";
            return (
              <li key={trip.reference} className="w-36 shrink-0">
                <Link href={`/admin/bookings/${trip.reference}`} className={`block rounded-xl px-2 pt-1 pb-1.5 hover:bg-white/8 ${done ? "text-white/60" : ""}`}>
                  <span
                    aria-hidden="true"
                    className={`block h-4 w-4 rounded-full border-[3px] ${
                      active ? "border-gold bg-gold ring-4 ring-gold/30" : done ? "border-[#4d6a72] bg-[#4d6a72]" : "border-gold bg-[#082229]"
                    }`}
                  />
                  <span className="mt-2 block text-sm font-semibold whitespace-nowrap">
                    {dayLabel(trip.booking.date)} {formatTime(trip.booking.time, "ar")}
                  </span>
                  <span className="block truncate text-xs text-white/75">{trip.booking.name || "طلب من واتساب"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
