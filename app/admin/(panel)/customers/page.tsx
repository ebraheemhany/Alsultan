import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader, Pagination, SearchForm } from "@/components/admin/ui";
import { customerHref, customerPhone } from "@/lib/admin/customer";
import { filterQuery, readFilter, type SearchParams } from "@/lib/admin/filter";
import { requestCount } from "@/lib/admin/labels";
import { sinceIso } from "@/lib/admin/time";
import { requireAdmin } from "@/lib/auth/session";
import { countCustomers, listCustomers } from "@/lib/booking/store";
import type { CustomerSummary } from "@/lib/booking/stored";

export const metadata: Metadata = { title: "العملاء" };
const PAGE_SIZE = 25;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const { search } = readFilter(params);
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);
  const [customers, total] = await Promise.all([
    listCustomers(search, PAGE_SIZE, (page - 1) * PAGE_SIZE),
    countCustomers(search),
  ]);

  return (
    <>
      <PageHeader title="العملاء" lead="كل من حجز أو فتح حسابًا في الموقع. كل رقم هاتف له ملف واحد، وطلبات واتساب التي وصلت بدون رقم تظهر في الحجوزات فقط." />
      <SearchForm action="/admin/customers" search={search} label="بحث في العملاء" placeholder="ابحث بالاسم أو الهاتف أو رقم الحجز أو العنوان" />
      {customers.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {customers.map((customer) => (
            <CustomerRow key={customer.customer} {...customer} />
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState>
            {search ? (
              <>
                لا يوجد عميل بهذا البحث.{" "}
                <Link href="/admin/customers" className="font-semibold text-brand hover:underline">
                  عرض كل العملاء
                </Link>
              </>
            ) : (
              "لا يوجد عملاء بعد. أول حجز برقم هاتف يفتح ملفًا لصاحبه تلقائيًا."
            )}
          </EmptyState>
        </div>
      )}
      <Pagination page={page} pages={Math.ceil(total / PAGE_SIZE)} href={(next) => `/admin/customers${filterQuery({ search }, next)}`} />
    </>
  );
}

function CustomerRow({ customer, name, lastSeen, total, open, completed, paid, registered }: CustomerSummary) {
  return (
    <li>
      <Link
        href={customerHref(customer)}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-2xl bg-card px-5 py-4 shadow-[0_1px_2px_#0a2a3314,0_6px_20px_-8px_#0a2a3326] ring-1 ring-border transition duration-200 hover:-translate-y-0.5 hover:ring-gold md:grid-cols-[minmax(0,1fr)_11rem_10rem_8rem] md:gap-x-6 md:px-6 dark:shadow-none"
      >
        <span className="min-w-0">
          <span className="block truncate font-heading text-lg leading-snug font-semibold">{name || "عميل من واتساب"}</span>
          <span className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            <span dir="ltr">{customerPhone(customer)}</span>
            {registered && <span className="font-medium text-success">له حساب</span>}
          </span>
        </span>
        <span className="text-sm max-md:order-3">
          <span className="block font-semibold">{requestCount(total)}</span>
          <span className="block text-muted-foreground">{total > 0 ? "آخر طلب" : "فتح حسابًا"} {sinceIso(lastSeen)}</span>
        </span>
        <span className="text-sm max-md:order-4 max-md:text-end">
          {completed > 0 && (
            <>
              <span className="block font-semibold">{paid.toLocaleString("en-US")} جنيه</span>
              <span className="block text-muted-foreground">رحلات مكتملة: {completed}</span>
            </>
          )}
        </span>
        <span className="flex justify-end">
          {open > 0 && (
            <span className="inline-flex h-7 items-center rounded-full bg-primary px-3 text-xs font-semibold whitespace-nowrap text-primary-foreground">
              طلبات مفتوحة: {open}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
