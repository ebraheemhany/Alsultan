"use client";

import { useState, useTransition } from "react";
import { Check, CircleAlert } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { saveFollowUp, type Result } from "@/app/admin/actions";
import { customerMessage, whatsappNumber, type CustomerMessage } from "@/lib/admin/customer";
import { statusLabels } from "@/lib/admin/labels";
import { BOOKING_STATUSES, type BookingFollowUp, type BookingStatus, type StoredBooking } from "@/lib/booking/stored";
import { whatsappLink } from "@/lib/site";
import { Field, NumberField } from "./editor";
import { inputClass, Panel, primaryButton, quietButton } from "./ui";
import { useUnsavedWarning } from "./useUnsavedWarning";

/** متابعة الحجز: الحالة والسعر والسائق، ورسايل واتساب الجاهزة للعميل */
export function FollowUp({ record }: { record: StoredBooking }) {
  const initial: BookingFollowUp = { status: record.status, price: record.price, driver: record.driver, note: record.note };
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const save = (next: BookingFollowUp) => {
    setValue(next);
    startTransition(async () => {
      const outcome = await saveFollowUp(record.reference, next).catch((): Result => ({
        error: "تعذر الاتصال. لم يتم الحفظ، حاول مرة أخرى.",
      }));
      setResult(outcome);
      if (!outcome.error) setSaved(next);
    });
  };
  const update = (patch: Partial<BookingFollowUp>) => {
    setResult(null);
    setValue({ ...value, ...patch });
  };

  const phone = whatsappNumber(record.booking.phone);
  /** بيفتح واتساب برسالة جاهزة، وبينقل الحجز للحالة المناسبة */
  const message = (kind: CustomerMessage, status?: BookingStatus) => {
    window.open(whatsappLink(phone, customerMessage(kind, record, value.price, value.driver)), "_blank", "noopener,noreferrer");
    if (status) save({ ...value, status });
  };

  return (
    <Panel title="المتابعة">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          save(value);
        }}
      >
        <div role="group" aria-label="حالة الحجز" className="grid grid-cols-2 gap-2">
          {BOOKING_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={value.status === status}
              disabled={pending}
              onClick={() => save({ ...value, status })}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm transition-colors first:col-span-2 ${
                value.status === status ? "border-primary bg-primary/15 font-semibold text-brand" : "border-border hover:bg-muted"
              }`}
            >
              {value.status === status && <Check className="h-4 w-4" />}
              {statusLabels[status]}
            </button>
          ))}
        </div>
        <NumberField label="السعر المتفق عليه (جنيه)" value={value.price} onChange={(price) => update({ price })} />
        <Field label="السائق والسيارة" hint="الاسم والهاتف ورقم اللوحة. تصل للعميل مع رسالة التأكيد.">
          <input value={value.driver} maxLength={200} onChange={(event) => update({ driver: event.target.value })} className={`${inputClass} h-11`} />
        </Field>
        <Field label="ملاحظات داخلية" hint="لا يراها العميل.">
          <textarea
            value={value.note}
            maxLength={3000}
            rows={3}
            onChange={(event) => update({ note: event.target.value })}
            className={`${inputClass} field-sizing-content min-h-20 py-2.5 leading-relaxed`}
          />
        </Field>
        <button disabled={pending || !dirty} className={`${primaryButton} w-full`}>
          {pending ? "جارٍ الحفظ..." : "حفظ"}
        </button>
        <p role="status" className="min-h-5 text-sm">
          {result?.error ? (
            <span className="flex items-center gap-2 font-medium text-destructive">
              <CircleAlert className="h-4 w-4 shrink-0" />
              {result.error}
            </span>
          ) : result && !dirty ? (
            <span className="flex items-center gap-2 font-medium text-success">
              <Check className="h-4 w-4 shrink-0" />
              تم الحفظ
            </span>
          ) : null}
        </p>
      </form>
      {phone && (
        <div className="mt-2 space-y-2 border-t border-border pt-5">
          <p className="mb-3 text-sm font-semibold">رسالة جاهزة للعميل على واتساب</p>
          <button type="button" disabled={pending || value.price === null} onClick={() => message("price", "quoted")} className={`${quietButton} w-full`}>
            <FaWhatsapp className="h-4 w-4 text-success" />
            إرسال السعر
          </button>
          <button type="button" disabled={pending} onClick={() => message("confirm", "confirmed")} className={`${quietButton} w-full`}>
            <FaWhatsapp className="h-4 w-4 text-success" />
            إرسال تأكيد الحجز
          </button>
          <button type="button" onClick={() => message("hello")} className={`${quietButton} w-full`}>
            <FaWhatsapp className="h-4 w-4 text-success" />
            فتح محادثة
          </button>
          <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
            الرسالة تُفتح في واتساب لتراجعها وترسلها بنفسك، وتتغير حالة الحجز تلقائيًا. زر السعر يعمل بعد كتابة السعر.
          </p>
        </div>
      )}
    </Panel>
  );
}
