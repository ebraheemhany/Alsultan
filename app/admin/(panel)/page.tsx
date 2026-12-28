import type { Metadata } from "next";
import Link from "next/link";
import { NextTrip } from "@/components/admin/NextTrip";
import { TicketList } from "@/components/admin/Ticket";
import { EmptyState } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { cairoDay, countBookings, listQuotesToChase, listTrips, listUnclosed, listWaiting } from "@/lib/booking/store";

export const metadata: Metadata = { title: "نظرة عامة" };
const LIMIT = 50;

/** غرفة التشغيل: الرحلة الجاية، ومين محتاج رد، وإيه اللي لسه ماتقفلش */
export default async function OverviewPage() {
  const { name } = await requireAdmin();
  const [waiting, counts, trips, quotes, unclosed] = await Promise.all([
    listWaiting(LIMIT),
    countBookings(),
    listTrips(cairoDay(), cairoDay(30)),
    listQuotesToChase(LIMIT),
    listUnclosed(),
  ]);

  return (
    <>
      <NextTrip name={name} trips={trips} />
      <div className="space-y-12">
        <Block title="تنتظر ردك" count={counts.new} lead={counts.new > LIMIT ? `الأقدم أولًا. يظهر هنا أقدم ${LIMIT} طلبًا.` : "الأقدم أولًا."} href="/admin/bookings">
          {waiting.length > 0 ? (
            <TicketList records={waiting} />
          ) : (
            <EmptyState>لا توجد حجوزات تنتظر ردك. أي حجز جديد من الموقع يظهر هنا تلقائيًا.</EmptyState>
          )}
        </Block>
        {quotes.length > 0 && (
          <Block
            title="أسعار تنتظر رد العميل"
            count={quotes.length}
            lead="مر يوم على آخر متابعة، أو اقترب موعد الرحلة أو فات. ذكّر العميل بالسعر، أو سجّل الحجز «ملغي»."
          >
            <TicketList records={quotes} />
          </Block>
        )}
        {unclosed.length > 0 && (
          <Block title="رحلات انتهى موعدها" count={unclosed.length} lead="افتح كل رحلة وسجّلها «مكتمل» أو «ملغي».">
            <TicketList records={unclosed} />
          </Block>
        )}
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
  lead: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-3 text-3xl leading-snug">
            {title}
            {count > 0 && (
              <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-gold px-2 font-sans text-base font-bold text-night">{count}</span>
            )}
          </h2>
          {count > 0 && <p className="text-sm text-muted-foreground">{lead}</p>}
        </div>
        {href && (
          <Link
            href={href}
            className="py-1.5 text-sm font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:decoration-current"
          >
            كل الحجوزات
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
