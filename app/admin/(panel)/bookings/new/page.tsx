import type { Metadata } from "next";
import { BookingEditor, type Contact } from "@/components/admin/BookingEditor";
import { SiteTexts } from "@/components/admin/SiteTexts";
import { PageHeader } from "@/components/admin/ui";
import { getAccount } from "@/lib/account/store";
import { vehicleChoices } from "@/lib/admin/cars";
import { customerPhone } from "@/lib/admin/customer";
import type { SearchParams } from "@/lib/admin/filter";
import { requireAdmin } from "@/lib/auth/session";
import { getCustomerBookings } from "@/lib/booking/store";
import { asLocale } from "@/lib/seo";

export const metadata: Metadata = { title: "إضافة حجز" };

/** بيانات العميل من آخر حجز ليه، أو من حسابه لو لسه ماحجزش */
async function contactOf(customer: string): Promise<Contact | undefined> {
  const [last] = await getCustomerBookings(customer);
  if (last) {
    const { name, phone, extraPhone } = last.booking;
    return { name, phone, extraPhone, locale: asLocale(last.locale) };
  }
  const account = await getAccount(customer);
  return account ? { name: account.name, phone: customerPhone(customer), extraPhone: account.extraPhone, locale: account.locale } : undefined;
}

/** ?customer=2010... من ملف العميل بيملا بياناته */
export default async function NewBookingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const { customer } = await searchParams;
  const [vehicles, contact] = await Promise.all([
    vehicleChoices(),
    typeof customer === "string" && customer ? contactOf(customer) : undefined,
  ]);
  return (
    <>
      <PageHeader
        title="إضافة حجز"
        lead="لحجز وصل بالهاتف أو من خارج الموقع. بعد الإضافة تفتح صفحة الحجز لتسجيل السعر والسائق والحالة."
        back={{ href: "/admin/bookings", label: "كل الحجوزات" }}
      />
      <SiteTexts>
        <BookingEditor vehicles={vehicles} contact={contact} />
      </SiteTexts>
    </>
  );
}
