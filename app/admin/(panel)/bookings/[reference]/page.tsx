import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { DeleteBooking } from "@/components/admin/DeleteBooking";
import { FollowUp } from "@/components/admin/FollowUp";
import { Scene, SunCar } from "@/components/admin/Scene";
import { Panel, StatusBadge } from "@/components/admin/ui";
import { carFor } from "@/lib/admin/cars";
import { tripTypeLabels } from "@/lib/admin/labels";
import { skyAt } from "@/lib/admin/time";
import { requireAdmin } from "@/lib/auth/session";
import { getBooking, getBookingEvents } from "@/lib/booking/store";
import { hasCoordinates, type Place } from "@/lib/booking/types";
import { cairoNow } from "@/lib/booking/validate";
import { formatDate, formatShortDate, formatTime } from "@/lib/format";
import { languageOf } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { phoneHref } from "@/lib/site";

export const metadata: Metadata = { title: "تفاصيل الحجز" };

/** وقت التسجيل بتوقيت القاهرة */
function moment(iso: string) {
  const [date, time] = cairoNow(new Date(iso)).split(" ");
  return `${formatShortDate(date, "ar")}، ${formatTime(time, "ar")}`;
}

export default async function BookingPage({ params }: { params: Promise<{ reference: string }> }) {
  await requireAdmin();
  const { reference } = await params;
  const record = await getBooking(reference);
  if (!record) notFound();
  const { booking } = record;
  const sky = skyAt(booking.time);
  const events = await getBookingEvents(reference);

  const trip: [string, React.ReactNode][] = [
    ["نوع الرحلة", tripTypeLabels[booking.tripType]],
    ["العودة", booking.roundTrip && `${formatDate(booking.returnDate, "ar")}، ${formatTime(booking.returnTime, "ar")}`],
    ["السيارة", record.vehicleName || "أي سيارة مناسبة"],
    ["الركاب", booking.passengers],
    ["الشنط", booking.luggage],
    ["رقم الطائرة", booking.flightNumber],
    ["المسافة", booking.distanceKm !== null && `${booking.distanceKm} كم تقريبًا`],
  ];
  const customer: [string, React.ReactNode][] = [
    ["الهاتف", booking.phone && <PhoneLink phone={booking.phone} />],
    ["هاتف إضافي", booking.extraPhone && <PhoneLink phone={booking.extraPhone} />],
    ["لغة العميل", languageOf(asLocale(record.locale)).name],
    ["العملة", record.currency],
    ["وصل من", record.source === "site" ? "نموذج الموقع" : "زر واتساب"],
    ["وقت التسجيل", moment(record.createdAt)],
  ];

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-4">
        <Link href="/admin/bookings" className="inline-flex items-center gap-1.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowRight className="h-4 w-4" />
          كل الحجوزات
        </Link>
        <DeleteBooking reference={reference} />
      </div>
      <Scene sky={sky} className="mb-6 [--ground:4.5rem] md:[--ground:5rem]">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 px-5 pt-6 md:px-9 md:pt-8">
          <div>
            <h1 className="flex flex-wrap items-center gap-3 text-3xl leading-snug md:text-4xl md:leading-snug">
              {booking.name || "طلب من واتساب"}
              <StatusBadge status={record.status} solid />
            </h1>
            <p dir="ltr" className="w-fit font-medium tracking-wide text-white/85 select-all">
              {reference}
            </p>
          </div>
          <p className="md:text-end">
            <span className="block font-heading text-3xl leading-snug font-semibold text-gold md:text-4xl md:leading-snug">{formatTime(booking.time, "ar")}</span>
            <span className="block text-white/90">{formatDate(booking.date, "ar")}</span>
          </p>
        </div>
        <ol className="grid items-end gap-x-6 gap-y-4 px-5 pt-6 md:grid-cols-[1fr_minmax(0,22rem)_1fr] md:px-9 md:pt-2">
          <Stop label="من" place={booking.pickup} />
          <li aria-hidden="true" className="max-md:order-last">
            <SunCar car={await carFor(booking)} sky={sky} className="mx-auto w-full max-w-64 translate-y-4 md:max-w-none md:translate-y-5" />
          </li>
          <Stop label="إلى" place={booking.dropoff} />
        </ol>
        <div className="flex h-(--ground) items-end justify-center">
          <span aria-hidden="true" className="road mb-6 w-full" />
        </div>
      </Scene>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <Panel title="الرحلة">
            <Details rows={trip} />
          </Panel>
          <Panel title="العميل">
            <Details rows={customer} />
            {booking.notes && (
              <div className="mt-5 rounded-xl bg-primary/12 p-4">
                <p className="text-sm font-semibold">ملاحظات العميل</p>
                <p className="mt-1 leading-relaxed whitespace-pre-line">{booking.notes}</p>
              </div>
            )}
          </Panel>
          {events.length > 0 && (
            <Panel title="سجل التغييرات">
              <ul className="space-y-3 text-sm">
                {events.map(({ at, author, text }, index) => (
                  <li key={index} className="flex flex-wrap justify-between gap-x-6">
                    <span className="font-medium">{text}</span>
                    <span className="text-muted-foreground">
                      {author}، {moment(at)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <div className="max-lg:-order-1 lg:sticky lg:top-6">
          <FollowUp key={reference} record={record} />
        </div>
      </div>
    </>
  );
}

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {rows
        .filter(([, value]) => value !== false && value !== "")
        .map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function Stop({ label, place }: { label: string; place: Place | null }) {
  return (
    <li className="flex gap-3 md:self-center">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-night">{label}</span>
      <span className="min-w-0 rounded-xl bg-night/55 px-3.5 py-2.5 leading-relaxed">
        <span className="line-clamp-3 font-medium">{place?.address}</span>
        {hasCoordinates(place) && (
          <a
            href={`https://maps.google.com/?q=${place.lat},${place.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex w-fit items-center gap-1.5 text-sm font-semibold text-gold hover:underline"
          >
            <MapPin className="h-3.5 w-3.5" />
            فتح على الخريطة
          </a>
        )}
      </span>
    </li>
  );
}

function PhoneLink({ phone }: { phone: string }) {
  return (
    <a href={phoneHref(phone)} className="flex w-fit items-center gap-1.5 text-brand hover:underline">
      <Phone className="h-3.5 w-3.5" />
      <span dir="ltr">{phone}</span>
    </a>
  );
}
