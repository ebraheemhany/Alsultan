import { readFilter } from "@/lib/admin/filter";
import { statusLabels, tripTypeLabels } from "@/lib/admin/labels";
import { currentAdmin } from "@/lib/auth/session";
import { cairoDay, listBookings } from "@/lib/booking/store";
import { cairoNow } from "@/lib/booking/validate";

/** العميل ممكن يكتب معادلة في اسمه، فأي خانة بتبدأ برمز معادلة بتتحول لنص */
function cell(value: string | number | null) {
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
}

/** ملف CSV بيفتح في Excel بالعربي، بنفس فلاتر الصفحة */
export async function GET(request: Request) {
  if (!(await currentAdmin())) return new Response("Unauthorized", { status: 401 });
  const filter = readFilter(Object.fromEntries(new URL(request.url).searchParams));
  const header = [
    "رقم الحجز", "الحالة", "تاريخ التسجيل", "موعد الرحلة", "نوع الرحلة", "الاسم", "الهاتف", "هاتف إضافي", "من", "إلى",
    "المسافة (كم)", "السيارة", "الركاب", "الشنط", "رقم الطائرة", "العودة", "السعر", "السائق", "ملاحظات العميل", "ملاحظات الشركة",
  ];
  const lines = (await listBookings(filter, 5000)).map(({ booking, ...record }) => [
    record.reference,
    statusLabels[record.status],
    cairoNow(new Date(record.createdAt)),
    `${booking.date} ${booking.time}`,
    tripTypeLabels[booking.tripType],
    booking.name,
    booking.phone,
    booking.extraPhone,
    booking.pickup?.address ?? "",
    booking.dropoff?.address ?? "",
    booking.distanceKm,
    record.vehicleName,
    booking.passengers,
    booking.luggage,
    booking.flightNumber,
    booking.roundTrip ? `${booking.returnDate} ${booking.returnTime}` : "",
    record.price,
    record.driver,
    booking.notes,
    record.note,
  ]);
  const csv = [header, ...lines].map((line) => line.map(cell).join(",")).join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${cairoDay()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
