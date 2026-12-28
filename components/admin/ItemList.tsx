"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { moveItem, removeItem, setPublished, type Result } from "@/app/admin/actions";
import type { Collection } from "@/lib/data/items";
import { ConfirmButton } from "./ConfirmButton";
import { Switch } from "./editor";
import { Showroom } from "./Showroom";
import { iconButton } from "./ui";

export interface ListRow {
  slug: string;
  name: string;
  detail: string;
  /** الفئة، للسيارات */
  group?: string;
  /** قيمة تحت الصورة، زي السعر */
  value?: string;
  image: string;
  published: boolean;
  /** الصفحة في الموقع */
  url?: string;
}

/** معرض السيارات والخدمات والمدن بشكلهم في الموقع، مع الترتيب والإظهار والحذف */
export function ItemList({ collection, rows, look = "photo" }: { collection: Collection; rows: ListRow[]; look?: "photo" | "showroom" }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const run = (action: () => Promise<Result>) =>
    startTransition(async () => {
      const result = await action().catch((): Result => ({ error: "تعذر الاتصال. حاول مرة أخرى." }));
      setError(result?.error ?? "");
    });

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <ul aria-busy={pending} className={`grid gap-x-5 gap-y-7 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${pending ? "opacity-70" : ""}`}>
        {rows.map(({ slug, name, detail, group, value, image, published, url }, index) => {
          const href = `/admin/${collection}/${slug}`;
          return (
            <li key={slug} className="group rounded-3xl bg-card p-2.5 shadow-[0_1px_2px_#0a2a3314,0_6px_20px_-8px_#0a2a3326] ring-1 ring-border dark:shadow-none">
              <Link href={href} className="relative block rounded-2xl">
                {look === "showroom" ? (
                  <Showroom image={image} category={detail} name={name} dimmed={!published} />
                ) : (
                  <Photo image={image} name={name} detail={detail} dimmed={!published} />
                )}
                <span className="absolute start-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-full bg-night px-1.5 text-xs font-bold text-gold ring-1 ring-gold/40 tabular-nums">
                  {index + 1}
                </span>
              </Link>
              <div className="flex min-h-11 items-center justify-between gap-3 px-2 pt-2.5 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">
                  {group}
                  {value && <span className="block truncate font-semibold text-foreground">{value}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-2 text-muted-foreground max-sm:me-0">
                  {published ? "ظاهر" : "مخفي"}
                  <Switch
                    label={`إظهار ${name} في الموقع`}
                    checked={published}
                    disabled={pending}
                    onChange={(next) => run(() => setPublished(collection, slug, next))}
                  />
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-border pt-1.5">
                <span className="flex">
                  <button type="button" title="تقديم في الترتيب" aria-label={`تقديم ${name} في الترتيب`} disabled={pending || index === 0} onClick={() => run(() => moveItem(collection, slug, -1))} className={iconButton}>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" title="تأخير في الترتيب" aria-label={`تأخير ${name} في الترتيب`} disabled={pending || index === rows.length - 1} onClick={() => run(() => moveItem(collection, slug, 1))} className={iconButton}>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </span>
                <span className="flex">
                  {url && published && (
                    <a href={url} target="_blank" rel="noopener" title="فتح في الموقع" aria-label={`فتح ${name} في الموقع`} className={iconButton}>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <ConfirmButton
                    title={`حذف ${name}؟`}
                    description="سيُحذف من الموقع نهائيًا. إن أردت إيقافه مؤقتًا فاستخدم زر الإظهار بدلًا من الحذف."
                    confirmLabel="حذف نهائي"
                    label={`حذف ${name}`}
                    action={() => removeItem(collection, slug)}
                    className={`${iconButton} hover:text-destructive`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </ConfirmButton>
                  <Link
                    href={href}
                    aria-label={`تعديل ${name}`}
                    className="ms-1 flex h-10 items-center gap-2 rounded-full bg-night px-4 text-sm font-semibold text-white transition-colors hover:bg-[#14505c] dark:bg-gold dark:text-night dark:hover:bg-[#e8c987]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    تعديل
                  </Link>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** زي كروت الخدمات في الصفحة الرئيسية */
function Photo({ image, name, detail, dimmed }: { image: string; name: string; detail: string; dimmed: boolean }) {
  return (
    <span className={`relative block aspect-[5/4] overflow-hidden rounded-2xl bg-night transition ${dimmed ? "opacity-60 grayscale" : ""}`}>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
      )}
      <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 p-4 text-white">
        <span className="block truncate font-heading text-2xl leading-snug font-semibold">{name}</span>
        <span className="block truncate text-sm text-white/85">{detail}</span>
      </span>
    </span>
  );
}
