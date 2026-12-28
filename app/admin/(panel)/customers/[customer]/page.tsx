import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { AccountLink } from "@/components/admin/AccountLink";
import { OfferForm, OfferList } from "@/components/admin/Offers";
import { glassButton, Scene } from "@/components/admin/Scene";
import { TicketList } from "@/components/admin/Ticket";
import { Details, type DetailRow, EmptyState, Panel, PhoneLink } from "@/components/admin/ui";
import { getAccount, listOffers } from "@/lib/account/store";
import { customerPhone, whatsappNumber } from "@/lib/admin/customer";
import { requestCount, sourceLabels, tripTypeLabels } from "@/lib/admin/labels";
import { shortPlace } from "@/lib/admin/place";
import { moment, sinceIso, skyAt } from "@/lib/admin/time";
import { requireAdmin } from "@/lib/auth/session";
import { cairoDay, getCustomerBookings, getCustomerEvents } from "@/lib/booking/store";
import { type CustomerEvent, isOpen, type StoredBooking } from "@/lib/booking/stored";
import { cairoNow } from "@/lib/booking/validate";
import { formatDate } from "@/lib/format";
import { languageOf } from "@/lib/languages";
import { asLocale } from "@/lib/seo";
import { phoneHref, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "ملف العميل" };

const CLOSED_SHOWN = 10;
const LOG_SHOWN = 15;

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];
const tripAt = ({ booking }: StoredBooking) => `${booking.date} ${booking.time}`;

/** كل قيمة واتكررت كام مرة، الأكتر الأول */
function tally(values: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a);
}

/** كل حاجة عن العميل في مكان واحد: بياناته، والمطلوب دلوقتي، واللي فات، وسجله */
export default async function CustomerPage({ params }: { params: Promise<{ customer: string }> }) {
  await requireAdmin();
  const { customer } = await params;
  const [records, events, account, offers] = await Promise.all([
    getCustomerBookings(customer),
    getCustomerEvents(customer),
    getAccount(customer),
    listOffers(customer),
  ]);
  if (records.length === 0 && !account) notFound();

  // العميل اللي فتح حساب ولسه ماطلبش مالوش حجوزات
  const latest = records.at(0);
  const first = records.at(-1);
  const today = cairoDay();
  const open = records.filter(({ status }) => isOpen(status)).sort((a, b) => tripAt(a).localeCompare(tripAt(b)));
  const closed = records.filter(({ status }) => !isOpen(status)).sort((a, b) => tripAt(b).localeCompare(tripAt(a)));
  const completed = closed.filter(({ status }) => status === "completed");
  const unpriced = completed.filter(({ price }) => price === null).length;
  const [name = "", ...otherNames] = unique([account?.name ?? "", ...records.map(({ booking }) => booking.name)]);
  const otherPhones = unique([account?.extraPhone ?? "", ...records.map(({ booking }) => booking.extraPhone)]).filter(
    (phone, index, phones) =>
      whatsappNumber(phone) !== customer && phones.findIndex((other) => whatsappNumber(other) === whatsappNumber(phone)) === index,
  );

  const stats: [string, React.ReactNode, string?][] = [
    ["كل الطلبات", records.length],
    ["رحلات مكتملة", completed.length],
    ["طلبات ملغية", closed.length - completed.length],
    [
      "قيمة الرحلات المكتملة",
      `${completed.reduce((total, { price }) => total + (price ?? 0), 0).toLocaleString("en-US")} جنيه`,
      unpriced > 0 ? `بدون سعر مسجل: ${unpriced}` : undefined,
    ],
  ];
  const details: DetailRow[] = [
    ["الهاتف", <PhoneLink key="phone" phone={latest?.booking.phone ?? customerPhone(customer)} />],
    ["هواتف أخرى", otherPhones.length > 0 && otherPhones.map((phone) => <PhoneLink key={phone} phone={phone} />)],
    ["حجز أيضًا باسم", otherNames.join("، ")],
    ["البريد الإلكتروني", account?.email],
    ["العنوان المعتاد", account?.address],
    ["لغة العميل", languageOf(asLocale(latest?.locale ?? account?.locale ?? "ar")).name],
    ["العملة", latest?.currency],
    ["طريقة الطلب", tally(records.map(({ source }) => sourceLabels[source])).map(([label, count]) => `${label} (${count})`).join("، ")],
    ["أول طلب", first && formatDate(cairoNow(new Date(first.createdAt)).slice(0, 10), "ar")],
    ["آخر طلب", latest && sinceIso(latest.createdAt)],
  ];
  const habits: [string, [string, number][]][] = [
    ["الخدمات", tally(records.map(({ booking }) => tripTypeLabels[booking.tripType]))],
    ["السيارات", tally(records.map(({ vehicleName }) => vehicleName || "أي سيارة مناسبة"))],
    ["الأماكن", tally(records.flatMap(({ booking }) => [shortPlace(booking.pickup?.address), shortPlace(booking.dropoff?.address)]))],
  ];
  const notes = records.filter(({ booking, note }) => booking.notes || note);
  const log = [
    ...events,
    ...records.map(({ reference, createdAt, source, booking }) => ({
      reference,
      at: createdAt,
      author: sourceLabels[source],
      text: `طلب جديد: ${tripTypeLabels[booking.tripType]}، من ${shortPlace(booking.pickup?.address)} إلى ${shortPlace(booking.dropoff?.address)}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <Link href="/admin/customers" className="mb-3 inline-flex items-center gap-1.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowRight className="h-4 w-4" />
        كل العملاء
      </Link>
      <Scene sky={skyAt(cairoNow().split(" ")[1])} className="mb-10 [--ground:11.5rem] md:[--ground:7.5rem]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 px-5 pt-7 pb-12 md:px-9 md:pt-10 md:pb-16">
          <div className="min-w-0">
            <p className="font-medium text-gold">{records.length > 1 ? "عميل متكرر" : records.length === 1 ? "عميل جديد" : "فتح حسابًا ولم يطلب بعد"}</p>
            <h1 className="text-3xl leading-snug break-words md:text-4xl md:leading-snug">{name || "عميل من واتساب"}</h1>
            <p dir="ltr" className="w-fit font-medium tracking-wide text-white/85 select-all">
              {customerPhone(customer)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/bookings/new?customer=${customer}`}
              className="flex h-12 items-center rounded-full bg-white/12 px-6 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              حجز جديد
            </Link>
            <a
              href={whatsappLink(customer)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center gap-2 rounded-full bg-gold px-6 font-semibold text-night transition-colors hover:bg-[#e8c987]"
            >
              <FaWhatsapp className="h-5 w-5" />
              محادثة واتساب
            </a>
            <a href={phoneHref(customerPhone(customer))} aria-label="الاتصال بالعميل" className={glassButton}>
              <Phone className="h-5 w-5" />
            </a>
          </div>
        </div>
        <dl className="grid h-(--ground) grid-cols-2 content-center gap-x-6 gap-y-4 px-5 md:grid-cols-4 md:px-9">
          {stats.map(([label, value, hint]) => (
            <div key={label}>
              <dt className="text-sm text-white/75">{label}</dt>
              <dd className="font-heading text-xl leading-snug font-semibold text-gold md:text-2xl md:leading-snug">
                {value}
                {hint && <span className="block font-sans text-xs font-normal text-white/75">{hint}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Scene>

      <div className="space-y-10">
        <Section title="الطلبات المفتوحة" count={open.length}>
          {open.length > 0 ? <TicketList records={open} /> : <EmptyState>لا يوجد طلب مفتوح لهذا العميل الآن.</EmptyState>}
        </Section>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Panel title="بيانات العميل">
            <Details rows={details} />
            {account?.preferences && <Note label="تفضيلات العميل" text={account.preferences} className="mt-5 bg-primary/12" />}
            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-3 text-sm">
                <span className="font-semibold">حساب الموقع: </span>
                {!account ? "لم يفتح حسابًا بعد" : account.verified ? "مفعّل، ويرى كل طلباته وعروضه" : "مفتوح، لكن رقمه غير مؤكد فلا يرى سجله القديم ولا عروضه الخاصة"}
              </p>
              <AccountLink customer={customer} label={!account ? "دعوته لفتح حساب" : account.verified ? "إرسال رابط كلمة سر جديدة" : "إرسال رابط التأكيد"} />
            </div>
          </Panel>
          {records.length > 0 && (
            <Panel title="ما يطلبه">
              <div className="space-y-5">
                {habits.map(([label, items]) => (
                  <Habit key={label} label={label} items={items} />
                ))}
              </div>
            </Panel>
          )}
        </div>

        <Panel title="عروض خاصة به" lead="تظهر له في حسابه على الموقع بعد تأكيد رقمه، مع العروض العامة.">
          {offers.length > 0 && (
            <div className="mb-6 border-b border-border pb-5">
              <OfferList offers={offers} today={today} />
            </div>
          )}
          <OfferForm customer={customer} today={today} />
        </Panel>

        {closed.length > 0 && (
          <Section title="الطلبات السابقة" count={closed.length}>
            <TicketList records={closed.slice(0, CLOSED_SHOWN)} />
            {closed.length > CLOSED_SHOWN && (
              <Link
                href={`/admin/bookings?q=${customer}`}
                className="mt-4 inline-block py-1.5 text-sm font-semibold text-brand underline decoration-gold decoration-2 underline-offset-4 hover:decoration-current"
              >
                عرض كل حجوزات العميل ({requestCount(records.length)})
              </Link>
            )}
          </Section>
        )}

        {notes.length > 0 && (
          <Panel title="الملاحظات">
            <ul className="space-y-5">
              {notes.map(({ reference, createdAt, booking, note }) => (
                <li key={reference} className="space-y-2">
                  <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                    <BookingLink reference={reference} />
                    {moment(createdAt)}
                  </p>
                  {booking.notes && <Note label="من العميل" text={booking.notes} className="bg-primary/12" />}
                  {note && <Note label="داخلية، لا يراها العميل" text={note} className="bg-muted" />}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {log.length > 0 && (
          <Panel title="سجل العميل" lead="كل طلب وصل منه، وكل تغيير تم على حجوزاته. الأحدث أولًا.">
            <Log entries={log.slice(0, LOG_SHOWN)} />
            {log.length > LOG_SHOWN && (
              <details className="mt-4">
                <summary className="w-fit cursor-pointer py-1.5 text-sm font-semibold text-brand">الأقدم ({log.length - LOG_SHOWN})</summary>
                <div className="mt-3">
                  <Log entries={log.slice(LOG_SHOWN)} />
                </div>
              </details>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-2xl leading-snug">
        {title}
        {count > 0 && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-gold px-2 font-sans text-sm font-bold text-night">{count}</span>
        )}
      </h2>
      {children}
    </section>
  );
}

/** أكتر 5 من كل نوع كفاية لمعرفة العميل بيطلب إيه */
function Habit({ label, items }: { label: string; items: [string, number][] }) {
  return (
    <div>
      <h3 className="font-sans text-sm font-normal text-muted-foreground">{label}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.slice(0, 5).map(([item, count]) => (
          <li key={item} className="flex min-h-9 max-w-full items-center gap-2 rounded-full border border-border py-1 ps-3.5 pe-1.5 text-sm font-medium">
            <span className="min-w-0 truncate">{item}</span>
            <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-bold tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Note({ label, text, className }: { label: string; text: string; className: string }) {
  return (
    <div className={`rounded-xl p-4 ${className}`}>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-1 leading-relaxed whitespace-pre-line">{text}</p>
    </div>
  );
}

function Log({ entries }: { entries: CustomerEvent[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {entries.map(({ reference, at, author, text }, index) => (
        <li key={index} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-b border-border pb-3 last:border-0 last:pb-0">
          <span className="font-medium">{text}</span>
          <span className="flex flex-wrap gap-x-3 text-muted-foreground">
            <span>
              {author}، {moment(at)}
            </span>
            <BookingLink reference={reference} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function BookingLink({ reference }: { reference: string }) {
  return (
    <Link href={`/admin/bookings/${reference}`} dir="ltr" className="font-medium text-brand hover:underline">
      {reference}
    </Link>
  );
}
