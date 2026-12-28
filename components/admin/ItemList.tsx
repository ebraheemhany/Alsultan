"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Pencil, Trash2 } from "lucide-react";
import { moveItem, removeItem, setPublished, type Result } from "@/app/admin/actions";
import type { Collection } from "@/lib/data/items";
import { ConfirmButton } from "./ConfirmButton";
import { Switch } from "./editor";
import { iconButton } from "./ui";

export interface ListRow {
  slug: string;
  name: string;
  detail: string;
  /** قيمة على الطرف، زي السعر */
  value?: string;
  image: string;
  published: boolean;
  /** الصفحة في الموقع */
  url?: string;
}

/** قايمة السيارات والخدمات والمدن: ترتيب وإظهار وحذف */
export function ItemList({ collection, rows, contain = false }: { collection: Collection; rows: ListRow[]; contain?: boolean }) {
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
      <ul aria-busy={pending} className={`divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card transition-opacity ${pending ? "opacity-70" : ""}`}>
        {rows.map(({ slug, name, detail, value, image, published, url }, index) => {
          const href = `/admin/${collection}/${slug}`;
          return (
            <li key={slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 md:flex-nowrap md:px-4">
              <Link href={href} className="flex min-w-0 flex-1 basis-60 items-center gap-4 rounded-lg">
                <span className={`relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary ${published ? "" : "opacity-50 grayscale"}`}>
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" loading="lazy" className={`h-full w-full ${contain ? "object-contain p-1" : "object-cover"}`} />
                  ) : (
                    <ImageOff className="h-5 w-5 text-muted-foreground" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className={`block truncate font-semibold ${published ? "" : "text-muted-foreground"}`}>{name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{detail}</span>
                </span>
              </Link>
              {value && <span className="shrink-0 text-sm font-medium max-md:hidden">{value}</span>}
              <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground max-md:me-auto">
                <Switch
                  label={`إظهار ${name} في الموقع`}
                  checked={published}
                  disabled={pending}
                  onChange={(next) => run(() => setPublished(collection, slug, next))}
                />
                <span className="w-10">{published ? "ظاهر" : "مخفي"}</span>
              </span>
              <span className="flex shrink-0">
                <button type="button" aria-label={`تحريك ${name} لأعلى`} disabled={pending || index === 0} onClick={() => run(() => moveItem(collection, slug, -1))} className={iconButton}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" aria-label={`تحريك ${name} لأسفل`} disabled={pending || index === rows.length - 1} onClick={() => run(() => moveItem(collection, slug, 1))} className={iconButton}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                {url && published && (
                  <a href={url} target="_blank" rel="noopener" aria-label={`فتح ${name} في الموقع`} className={`${iconButton} max-sm:hidden`}>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <Link href={href} aria-label={`تعديل ${name}`} className={iconButton}>
                  <Pencil className="h-4 w-4" />
                </Link>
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
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
