import type { Metadata } from "next";
import Link from "next/link";
import { BookingList } from "@/components/admin/BookingRow";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { cairoDay, countBookings, listBookings, listTrips, listUnclosed } from "@/lib/booking/store";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "نظرة عامة" };

/** الصفحة دي قايمة شغل: مين محتاج رد، وإيه الرحلات القريبة، وإيه اللي لسه ماتقفلش */
export default async function OverviewPage() {
  const { name } = await requireAdmin();
  const today = cairoDay();
  const [waiting, counts, trips, unclosed] = await Promise.all([
    listBookings({ status: "new" }, 50),
    countBookings(),
    listTrips(today, cairoDay(2)),
    listUnclosed(),
  ]);
  const days = [
    { title: "رحلات اليوم", records: trips.filter(({ booking }) => booking.date === today), empty: "لا توجد رحلات اليوم." },
    { title: "رحلات الغد", records: trips.filter(({ booking }) => booking.date !== today), empty: "لا توجد رحلات غدًا." },
  ];

  return (
    <>
      <PageHeader title={`أهلًا ${name}`} lead={formatDate(today, "ar")} />
      <div className="space-y-10">
        <Block title="حجوزات تنتظر ردك" count={counts.new} href="/admin/bookings">
          {waiting.length > 0 ? (
            // الأقدم أولًا، لأنه مستني من بدري
            <BookingList records={waiting.toReversed()} />
          ) : (
            <EmptyState>لا توجد حجوزات جديدة. أي حجز جديد من الموقع يظهر هنا تلقائيًا.</EmptyState>
          )}
        </Block>
        {unclosed.length > 0 && (
          <Block title="رحلات انتهى موعدها" count={unclosed.length} lead="افتح كل رحلة وسجّلها «مكتمل» أو «ملغي».">
            <BookingList records={unclosed} />
          </Block>
        )}
        {days.map(({ title, records, empty }) => (
          <Block key={title} title={title} count={records.length}>
            {records.length > 0 ? <BookingList records={records} /> : <p className="text-muted-foreground">{empty}</p>}
          </Block>
        ))}
      </div>
    </>
  );
}

function Block({
  title,
  count,
  lead,
  href,
  children,
}: {
  title: string;
  count: number;
  lead?: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl leading-snug">
            {title}
            {count > 0 && <span className="ms-2 font-sans text-base font-medium text-muted-foreground">{count}</span>}
          </h2>
          {lead && <p className="text-sm text-muted-foreground">{lead}</p>}
        </div>
        {href && (
          <Link href={href} className="py-1.5 text-sm font-semibold text-brand hover:underline">
            كل الحجوزات
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
