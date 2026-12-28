import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Download, Search, X } from "lucide-react";
import { TicketList } from "@/components/admin/Ticket";
import { EmptyState, inputClass, PageHeader, quietButton } from "@/components/admin/ui";
import { filterQuery, readFilter, type SearchParams } from "@/lib/admin/filter";
import { periodLabels, statusLabels } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth/session";
import { BOOKING_PERIODS, countBookings, listBookings } from "@/lib/booking/store";
import { BOOKING_STATUSES } from "@/lib/booking/stored";

export const metadata: Metadata = { title: "الحجوزات" };
const PAGE_SIZE = 25;

export default async function BookingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const filter = readFilter(params);
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);
  const [records, counts] = await Promise.all([
    listBookings(filter, PAGE_SIZE, (page - 1) * PAGE_SIZE),
    countBookings({ period: filter.period, search: filter.search }),
  ]);
  const all = Object.values(counts).reduce((total, count) => total + count, 0);
  const pages = Math.ceil((filter.status ? counts[filter.status] : all) / PAGE_SIZE);
  const filtered = Boolean(filter.status || filter.period || filter.search);

  return (
    <>
      <PageHeader title="الحجوزات">
        <a href={`/admin/bookings/export${filterQuery(filter)}`} download className={quietButton}>
          <Download className="h-4 w-4" />
          تنزيل Excel
        </a>
      </PageHeader>

      <Form action="/admin/bookings" className="relative">
        {filter.status && <input type="hidden" name="status" value={filter.status} />}
        {filter.period && <input type="hidden" name="period" value={filter.period} />}
        <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          key={filter.search}
          type="search"
          name="q"
          defaultValue={filter.search}
          aria-label="بحث في الحجوزات"
          placeholder="ابحث بالاسم أو الهاتف أو رقم الحجز أو العنوان"
          className={`${inputClass} h-13 rounded-full! ps-11`}
        />
      </Form>

      <nav aria-label="حالة الحجز" className="mt-5 flex gap-1 overflow-x-auto rounded-full bg-night p-1.5 text-white [scrollbar-width:none] dark:bg-card">
        {[undefined, ...BOOKING_STATUSES].map((status) => {
          const active = filter.status === status;
          return (
            <Link
              key={status ?? "all"}
              href={`/admin/bookings${filterQuery({ ...filter, status })}`}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors md:flex-1 ${
                active ? "bg-gold text-night" : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {status ? statusLabels[status] : "الكل"}
              <span className="text-xs opacity-75 tabular-nums">{status ? counts[status] : all}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-4 mb-6 flex flex-wrap items-center gap-2">
        {BOOKING_PERIODS.map((period) => {
          const active = filter.period === period;
          return (
            <Link
              key={period}
              href={`/admin/bookings${filterQuery({ ...filter, period: active ? undefined : period })}`}
              aria-current={active ? "true" : undefined}
              className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors ${
                active ? "border-primary bg-primary/15 font-semibold text-brand" : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {periodLabels[period]}
              {active && <X className="h-3.5 w-3.5" />}
            </Link>
          );
        })}
      </div>

      {records.length > 0 ? (
        <TicketList records={records} />
      ) : (
        <EmptyState>
          {filtered ? (
            <>
              لا توجد حجوزات بهذه الاختيارات.{" "}
              <Link href="/admin/bookings" className="font-semibold text-brand hover:underline">
                عرض كل الحجوزات
              </Link>
            </>
          ) : (
            "لم يصل أي حجز بعد. أي حجز من الموقع أو من زر واتساب يظهر هنا تلقائيًا."
          )}
        </EmptyState>
      )}

      {pages > 1 && (
        <nav aria-label="الصفحات" className="mt-5 flex items-center justify-center gap-4 text-sm">
          {page > 1 && (
            <Link href={`/admin/bookings${filterQuery(filter, page - 1)}`} className={quietButton}>
              السابق
            </Link>
          )}
          <span className="text-muted-foreground">
            صفحة {page} من {pages}
          </span>
          {page < pages && (
            <Link href={`/admin/bookings${filterQuery(filter, page + 1)}`} className={quietButton}>
              التالي
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
