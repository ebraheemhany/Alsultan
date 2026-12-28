import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Phone } from "lucide-react";
import { DeleteBooking } from "@/components/admin/DeleteBooking";
import { FollowUp } from "@/components/admin/FollowUp";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { tripTypeLabels } from "@/lib/admin/labels";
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
  const events = await getBookingEvents(reference);

  const trip: [string, React.ReactNode][] = [
    ["نوع الرحلة", tripTypeLabels[booking.tripType]],
    ["الموعد", `${formatDate(booking.date, "ar")}، ${formatTime(booking.time, "ar")}`],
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
      <PageHeader
        back={{ href: "/admin/bookings", label: "كل الحجوزات" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {booking.name || "طلب من واتساب"}
            <StatusBadge status={record.status} />
          </span>
        }
        lead={
          <span dir="ltr" className="font-medium tracking-wide select-all">
            {reference}
          </span>
        }
      >
        <DeleteBooking reference={reference} />
      </PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <Panel title="الرحلة">
            <ol className="mb-6 space-y-4">
              <Stop label="من" place={booking.pickup} />
              <Stop label="إلى" place={booking.dropoff} />
            </ol>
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
    <li className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night text-xs font-semibold text-gold">{label}</span>
      <span className="pt-1">
        <span className="font-medium">{place?.address}</span>
        {hasCoordinates(place) && (
          <a
            href={`https://maps.google.com/?q=${place.lat},${place.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex w-fit items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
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
