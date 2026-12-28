import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { statusLabels } from "@/lib/admin/labels";
import type { BookingStatus } from "@/lib/booking/stored";

/** أشكال مشتركة في الداشبورد، من غير حالة */

export const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-input px-3.5 text-base outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/25 md:text-sm";
export const primaryButton =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50";
export const quietButton =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";
export const iconButton =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30";

export function PageHeader({
  title,
  lead,
  back,
  children,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="relative mb-7 pb-5 md:mb-9">
      <span aria-hidden="true" className="road absolute inset-x-0 bottom-0 opacity-70" />
      {back && (
        <Link
          href={back.href}
          className="mb-2 inline-flex items-center gap-1.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowRight className="h-4 w-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-3xl leading-snug md:text-4xl md:leading-snug">{title}</h1>
          {lead && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{lead}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}

export function Panel({
  title,
  lead,
  aside,
  children,
  className = "",
}: {
  title?: string;
  lead?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl bg-card p-5 shadow-[0_1px_2px_#0a2a3314,0_6px_20px_-8px_#0a2a3326] ring-1 ring-border md:p-6 dark:shadow-none ${className}`}>
      {title && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl leading-snug">{title}</h2>
            {lead && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{lead}</p>}
          </div>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

const statusColors: Record<BookingStatus, string> = {
  new: "bg-primary text-primary-foreground",
  quoted: "bg-sky-600/12 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300",
  confirmed: "bg-success/12 text-success",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

/** solid: فوق المشاهد الغامقة */
export function StatusBadge({ status, solid = false }: { status: BookingStatus; solid?: boolean }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold font-sans whitespace-nowrap ${solid ? "bg-white text-night" : statusColors[status]}`}>
      {statusLabels[status]}
    </span>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border-2 border-dashed border-gold/50 px-6 py-14 text-center text-muted-foreground">{children}</p>;
}
