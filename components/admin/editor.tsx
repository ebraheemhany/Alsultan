"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, CircleAlert, ImageUp, Loader2, Plus, Trash2 } from "lucide-react";
import type { Result } from "@/app/admin/actions";
import { routing, type Locale } from "@/i18n/routing";
import type { Localized } from "@/lib/data/fleet";
import { languages } from "@/lib/languages";
import { useUnsavedWarning } from "./useUnsavedWarning";
import { iconButton, inputClass, primaryButton, quietButton } from "./ui";

/** أدوات كل صفحات التعديل: الحفظ، واللغات، والخانات، والصور */

export const emptyText = (): Localized =>
  Object.fromEntries(routing.locales.map((locale) => [locale, ""])) as Localized;

const isText = (value: object): value is Localized => "ar" in value && typeof value.ar === "string";

/** نصوص ليها عربي ولسه ماتترجمتش للغة دي */
function countMissing(value: unknown, locale: Locale): number {
  if (typeof value !== "object" || value === null) return 0;
  if (isText(value)) return value.ar && !value[locale] ? 1 : 0;
  return Object.values(value).reduce((total: number, item) => total + countMissing(item, locale), 0);
}

const EditorLocale = createContext<Locale>("ar");

interface EditorProps<T> {
  initial: T;
  /** بيتحفظ على إنه عنصر جديد، فالزرار شغال من غير تعديل */
  isNew?: boolean;
  onSave: (value: T) => Promise<Result>;
  onSaved?: () => void;
  /** صفحة فيها نصوص بكل اللغات */
  localized?: boolean;
  savedText?: string;
  children: (value: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}

export function Editor<T extends object>({
  initial,
  isNew,
  onSave,
  onSaved,
  localized = true,
  savedText = "تم الحفظ، والتعديل ظاهر في الموقع.",
  children,
}: EditorProps<T>) {
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [locale, setLocale] = useState<Locale>("ar");
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  useUnsavedWarning(dirty);

  const save = () =>
    startTransition(async () => {
      setError("");
      const result = await onSave(value).catch((): Result => ({ error: "تعذر الاتصال. لم يتم الحفظ، حاول مرة أخرى." }));
      if (result?.error) return setError(result.error);
      setSaved(value);
      setJustSaved(true);
      onSaved?.();
    });

  return (
    <EditorLocale value={locale}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        {localized && <LocaleTabs value={locale} onChange={setLocale} missingIn={(item) => countMissing(value, item)} />}
        <div className="space-y-5">
          {children(value, (patch) => {
            setJustSaved(false);
            setError("");
            setValue((current) => ({ ...current, ...patch }));
          })}
        </div>
        <div className="sticky bottom-16 z-20 lg:bottom-0 -mx-4 mt-6 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-sm md:-mx-8 md:px-8">
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <p role="status" className="me-auto flex min-w-0 items-center gap-2 text-sm">
              {error ? (
                <span className="flex items-center gap-2 font-medium text-destructive">
                  <CircleAlert className="h-4 w-4 shrink-0" />
                  {error}
                </span>
              ) : justSaved && !dirty ? (
                <span className="flex items-center gap-2 font-medium text-success">
                  <Check className="h-4 w-4 shrink-0" />
                  {savedText}
                </span>
              ) : dirty ? (
                <span className="text-muted-foreground">تعديلات لم تُحفظ بعد</span>
              ) : null}
            </p>
            {dirty && !isNew && (
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setValue(saved);
                  setError("");
                }}
                className={quietButton}
              >
                تراجع
              </button>
            )}
            <button disabled={pending || (!dirty && !isNew)} className={primaryButton}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isNew ? "إضافة" : "حفظ التعديلات"}
            </button>
          </div>
        </div>
      </form>
    </EditorLocale>
  );
}

function LocaleTabs({
  value,
  onChange,
  missingIn,
}: {
  value: Locale;
  onChange: (locale: Locale) => void;
  missingIn: (locale: Locale) => number;
}) {
  return (
    <div className="sticky top-16 z-20 -mx-4 mb-5 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm md:-mx-8 md:px-8 lg:top-0">
      <div role="group" aria-label="لغة النصوص" className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {languages.map(({ value: locale, name }) => {
          const missing = missingIn(locale);
          return (
            <button
              key={locale}
              type="button"
              aria-pressed={locale === value}
              onClick={() => onChange(locale)}
              className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                locale === value ? "bg-night text-white dark:bg-gold dark:text-night" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {name}
              {missing > 0 && (
                <span
                  title={`${missing} نصوص غير مترجمة`}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/25 px-1 text-xs font-semibold tabular-nums"
                >
                  {missing}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {value !== "ar" && (
        <p className="pt-2 pb-1 text-xs text-muted-foreground">
          الخانة الفارغة تظهر في الموقع بالإنجليزية، وإن لم توجد فبالعربية.
        </p>
      )}
    </div>
  );
}

export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">{hint}</span>}
    </label>
  );
}

/** خانة نص باللغة المختارة من فوق. النص العربي بيظهر كمرجع وقت الترجمة */
export function TextField({
  label,
  hint,
  value,
  onChange,
  rows = 1,
  className,
}: {
  label: string;
  hint?: string;
  value: Localized;
  onChange: (value: Localized) => void;
  rows?: number;
  className?: string;
}) {
  const locale = useContext(EditorLocale);
  const shared = {
    value: value[locale],
    lang: locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...value, [locale]: event.target.value }),
  };
  return (
    <Field label={label} hint={locale === "ar" ? hint : value.ar} className={className}>
      {rows > 1 ? (
        <textarea {...shared} rows={rows} className={`${inputClass} field-sizing-content py-2.5 leading-relaxed`} style={{ minHeight: `${rows * 1.7}rem` }} />
      ) : (
        <input {...shared} className={`${inputClass} h-11`} />
      )}
    </Field>
  );
}

/** خانة رقم ممكن تفضل فاضية */
export function NumberField({
  label,
  hint,
  value,
  onChange,
  step = 1,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: number | null;
  onChange: (value: number | null) => void;
  step?: number | "any";
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"}
        step={step}
        dir="ltr"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value === "" ? null : event.target.valueAsNumber)}
        className={`${inputClass} h-11 text-end`}
      />
    </Field>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} onChange={onChange} />
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <span className="relative inline-flex h-7 w-12 shrink-0">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => onChange(event.target.checked)}
        className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
      />
      <span className="absolute inset-0 rounded-full bg-muted-foreground/35 transition-colors peer-checked:bg-success peer-focus-visible:ring-3 peer-focus-visible:ring-primary/50" />
      <span className="absolute start-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:-translate-x-5" />
    </span>
  );
}

export function Choices<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: { value: V; label: string; icon?: React.ElementType }[];
  onChange: (value: V) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value: option, label: name, icon: Icon }) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            aria-label={name}
            title={Icon ? name : undefined}
            onClick={() => onChange(option)}
            className={`flex h-10 items-center justify-center rounded-full border text-sm transition-colors ${Icon ? "w-10" : "px-4"} ${
              option === value ? "border-primary bg-primary/15 font-semibold text-brand" : "border-border hover:bg-muted"
            }`}
          >
            {Icon ? <Icon className="h-4.5 w-4.5" /> : name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** قايمة عناصر جوه الصفحة (مميزات، أسئلة، بنود) مع الترتيب والحذف */
export function Repeater<T>({
  items,
  onChange,
  create,
  max,
  addLabel,
  itemLabel,
  children,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  max: number;
  addLabel: string;
  itemLabel: string;
  children: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-border bg-background p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-brand">
              {itemLabel} {index + 1}
            </p>
            <div className="-me-2 flex">
              <button type="button" aria-label="تحريك لأعلى" disabled={index === 0} onClick={() => move(index, index - 1)} className={iconButton}>
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="تحريك لأسفل"
                disabled={index === items.length - 1}
                onClick={() => move(index, index + 1)}
                className={iconButton}
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={`حذف ${itemLabel} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                className={`${iconButton} hover:text-destructive`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="space-y-4">
            {children(item, (patch) => onChange(items.map((existing, i) => (i === index ? { ...existing, ...patch } : existing))))}
          </div>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, create()])} className={quietButton}>
          <Plus className="h-4 w-4" />
          {addLabel}
        </button>
      )}
    </div>
  );
}

/** الصور الكبيرة من الموبايل بتتصغر قبل الرفع، والشفافية بتفضل زي ما هي */
async function shrink(file: File): Promise<Blob> {
  if (file.size < 3_000_000) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), "image/webp", 0.9));
}

export function ImageField({
  label,
  hint,
  preview,
  kind = "photo",
  onChange,
  onReset,
  resetLabel = "الصورة الأصلية",
}: {
  label: string;
  hint?: string;
  /** رابط الصورة الظاهرة حاليًا، أو "" */
  preview: string;
  kind?: "photo" | "cutout";
  onChange: (url: string) => void;
  onReset?: () => void;
  resetLabel?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("kind", kind);
      form.set("file", await shrink(file), "image");
      const response = await fetch("/admin/upload", { method: "POST", body: form });
      const result = (await response.json()) as { url?: string; error?: string };
      if (result.url) onChange(result.url);
      else setError(result.error ?? "تعذر رفع الصورة.");
    } catch {
      setError("تعذر رفع الصورة. تأكد من الملف والاتصال.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <label
        className={`group relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-border has-focus-visible:ring-3 has-focus-visible:ring-primary/50 ${
          kind === "cutout" ? "bg-secondary" : "bg-muted"
        }`}
      >
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className={`absolute inset-0 h-full w-full ${kind === "cutout" ? "object-contain p-3" : "object-cover"}`} />
        )}
        <span
          className={`relative flex items-center gap-2 rounded-full bg-night/85 px-4 py-2.5 text-sm font-semibold text-white transition-opacity ${
            preview && !busy ? "md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100" : ""
          }`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
          {busy ? "جارٍ الرفع..." : preview ? "تغيير الصورة" : "رفع صورة"}
        </span>
        <input
          type="file"
          accept={kind === "cutout" ? "image/png,image/webp" : "image/jpeg,image/png,image/webp"}
          disabled={busy}
          aria-label={label}
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>
      <div className="mt-1.5 flex items-start justify-between gap-3 text-xs leading-relaxed">
        <p role={error ? "alert" : undefined} className={error ? "font-medium text-destructive" : "text-muted-foreground"}>
          {error || hint}
        </p>
        {onReset && (
          <button type="button" onClick={onReset} className="shrink-0 py-1 font-semibold text-brand hover:underline">
            {resetLabel}
          </button>
        )}
      </div>
    </div>
  );
}
