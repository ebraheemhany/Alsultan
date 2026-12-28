"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { createOffer, removeOffer, type Result } from "@/app/admin/actions";
import type { Offer } from "@/lib/account/types";
import { customerHref, customerPhone } from "@/lib/admin/customer";
import { formatShortDate } from "@/lib/format";
import { ConfirmButton } from "./ConfirmButton";
import { Field } from "./editor";
import { iconButton, inputClass, primaryButton } from "./ui";

const empty = { title: "", titleEn: "", text: "", textEn: "", expiresOn: "" };

/** إضافة عرض. customer = "" لكل العملاء، والإنجليزي بيظهر للي متصفح الموقع بلغة تانية */
export function OfferForm({ customer, today }: { customer: string; today: string }) {
  const [value, setValue] = useState(empty);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, startTransition] = useTransition();
  const bind = (key: keyof typeof empty) => ({
    value: value[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setResult(null);
      setValue({ ...value, [key]: event.target.value });
    },
  });
  const area = `${inputClass} field-sizing-content min-h-20 py-2.5 leading-relaxed`;
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const outcome = await createOffer(customer, value).catch((): Result => ({ error: "تعذر الاتصال. حاول مرة أخرى." }));
          setResult(outcome);
          if (!outcome.error) setValue(empty);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="عنوان العرض" hint="مثل: خصم 20% على رحلتك القادمة">
          <input {...bind("title")} required maxLength={100} className={`${inputClass} h-11`} />
        </Field>
        <Field label="العنوان بالإنجليزية" hint="اختياري، يظهر لمن يتصفح بلغة غير العربية.">
          <input {...bind("titleEn")} dir="ltr" lang="en" maxLength={100} className={`${inputClass} h-11`} />
        </Field>
        <Field label="التفاصيل والشروط">
          <textarea {...bind("text")} rows={3} maxLength={600} className={area} />
        </Field>
        <Field label="التفاصيل بالإنجليزية">
          <textarea {...bind("textEn")} dir="ltr" lang="en" rows={3} maxLength={600} className={area} />
        </Field>
        <Field label="آخر يوم للعرض" hint="اتركه فارغًا لعرض بدون نهاية.">
          <input {...bind("expiresOn")} type="date" min={today} dir="ltr" className={`${inputClass} h-11`} />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className={primaryButton}>
          إضافة العرض
        </button>
        {result && (
          <p role="status" className={`text-sm font-medium ${result.error ? "text-destructive" : "text-success"}`}>
            {result.error ?? "تمت إضافة العرض."}
          </p>
        )}
      </div>
    </form>
  );
}

export function OfferList({ offers, today, showCustomer = false }: { offers: Offer[]; today: string; showCustomer?: boolean }) {
  return (
    <ul className="divide-y divide-border">
      {offers.map(({ id, customer, title, text, expiresOn, author }) => {
        const expired = expiresOn !== "" && expiresOn < today;
        return (
          <li key={id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div className={`min-w-0 ${expired ? "opacity-60" : ""}`}>
              <p className="font-semibold wrap-break-word">{title.ar}</p>
              {text.ar && <p className="mt-1 text-sm leading-relaxed wrap-break-word whitespace-pre-line">{text.ar}</p>}
              <p className="mt-1.5 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                <span>{expired ? "انتهى" : expiresOn ? `حتى ${formatShortDate(expiresOn, "ar")} ${expiresOn.slice(0, 4)}` : "بدون نهاية"}</span>
                {showCustomer &&
                  (customer ? (
                    <Link href={customerHref(customer)} dir="ltr" className="font-medium text-brand hover:underline">
                      {customerPhone(customer)}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">لكل العملاء</span>
                  ))}
                <span>{author}</span>
              </p>
            </div>
            <ConfirmButton
              title="حذف العرض؟"
              description={`سيختفي «${title.ar}» من حساب العميل فورًا.`}
              confirmLabel="حذف"
              label={`حذف ${title.ar}`}
              action={() => removeOffer(id)}
              className={`${iconButton} hover:text-destructive`}
            >
              <Trash2 className="h-4 w-4" />
            </ConfirmButton>
          </li>
        );
      })}
    </ul>
  );
}
