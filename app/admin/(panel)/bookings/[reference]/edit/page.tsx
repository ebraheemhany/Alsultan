import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingEditor } from "@/components/admin/BookingEditor";
import { SiteTexts } from "@/components/admin/SiteTexts";
import { PageHeader } from "@/components/admin/ui";
import { vehicleChoices } from "@/lib/admin/cars";
import { requireAdmin } from "@/lib/auth/session";
import { getBooking } from "@/lib/booking/store";

export const metadata: Metadata = { title: "تعديل الحجز" };

export default async function EditBookingPage({ params }: { params: Promise<{ reference: string }> }) {
  await requireAdmin();
  const { reference } = await params;
  const record = await getBooking(reference);
  if (!record) notFound();
  return (
    <>
      <PageHeader
        title="تعديل الحجز"
        lead="كل تغيير يُكتب في سجل الحجز. إن تغيّر الموعد أو المكان، أرسل للعميل رسالة التأكيد من صفحة الحجز."
        back={{ href: `/admin/bookings/${reference}`, label: record.booking.name || reference }}
      />
      <SiteTexts>
        <BookingEditor record={record} vehicles={await vehicleChoices(record)} />
      </SiteTexts>
    </>
  );
}
