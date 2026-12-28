"use client";

import { useState, useTransition } from "react";
import { Check, CircleAlert, Loader2, RotateCcw, Search } from "lucide-react";
import { saveTexts, type Result } from "@/app/admin/actions";
import type { Locale } from "@/i18n/routing";
import { inputClass, primaryButton, quietButton } from "./ui";
import { useUnsavedWarning } from "./useUnsavedWarning";

/** أقسام i18n/messages بأسماء مفهومة، بترتيب الأهمية */
const sections = {
  Home: "الصفحة الرئيسية",
  About: "من نحن",
  Contact: "اتصل بنا",
  Fleet: "السيارات",
  Service: "صفحات الخدمات",
  Cta: "دعوة الحجز أسفل الصفحات",
  Booking: "نموذج الحجز",
  Account: "حساب العميل",
  SearchBar: "شريط الحجز السريع",
  Map: "الخريطة",
  Nav: "القائمة",
  Footer: "أسفل الموقع",
  Common: "نصوص مشتركة",
  Faq: "الأسئلة الشائعة",
  Preferences: "اللغة والعملة",
  Theme: "المظهر",
  Legal: "الشروط والخصوصية",
  Credits: "مصادر الصور",
  ErrorPages: "صفحات الخطأ",
} as const;
type Section = keyof typeof sections;

/** الأنواع اللي معناها مش واضح من النص نفسه */
const roles: Record<string, string> = {
  metaTitle: "عنوان الصفحة في جوجل",
  metaDescription: "وصف الصفحة في جوجل",
  title: "عنوان",
  lead: "مقدمة",
  eyebrow: "سطر فوق العنوان",
};

interface TextsEditorProps {
  locale: Locale;
  originals: Record<string, string>;
  overrides: Record<string, string>;
  /** النص العربي الحالي، مرجع وقت الترجمة */
  arabic: Record<string, string>;
}

export function TextsEditor({ locale, originals, overrides, arabic }: TextsEditorProps) {
  const [section, setSection] = useState<Section>("Home");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(() => ({ ...originals, ...overrides }));
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [pending, startTransition] = useTransition();
  const count = Object.keys(changes).length;
  useUnsavedWarning(count > 0);

  const query = search.trim().toLowerCase();
  const keys = Object.keys(originals).filter((key) =>
    query
      ? `${changes[key] ?? saved[key]} ${arabic[key] ?? ""}`.toLowerCase().includes(query)
      : key.startsWith(`${section}.`),
  );

  const change = (key: string, text: string) => {
    setResult(null);
    const next = { ...changes, [key]: text };
    if (text === saved[key]) delete next[key];
    setChanges(next);
  };

  const save = () =>
    startTransition(async () => {
      const next = await saveTexts(locale, changes).catch((): Result => ({ error: "تعذر الاتصال. لم يتم الحفظ، حاول مرة أخرى." }));
      setResult(next);
      if (next.error) return;
      setSaved({ ...saved, ...changes });
      setChanges({});
    });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label className="relative mb-5 block">
        <span className="sr-only">بحث في النصوص</span>
        <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ابحث عن أي جملة مكتوبة في الموقع"
          className={`${inputClass} h-12 ps-11`}
        />
      </label>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="أقسام الموقع" className={`flex gap-1 max-lg:overflow-x-auto max-lg:pb-1 lg:sticky lg:top-6 lg:flex-col ${query ? "opacity-50" : ""}`}>
          {(Object.keys(sections) as Section[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-current={!query && key === section ? "true" : undefined}
              onClick={() => {
                setSearch("");
                setSection(key);
              }}
              className={`min-h-10 shrink-0 rounded-lg px-3 text-start text-sm font-medium transition-colors ${
                !query && key === section ? "bg-primary/15 text-brand" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {sections[key]}
            </button>
          ))}
        </nav>
        <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
          {keys.length === 0 && <p className="py-12 text-center text-muted-foreground">لا يوجد نص بهذه الكلمات.</p>}
          {keys.map((key) => {
            const text = changes[key] ?? saved[key];
            const edited = text !== originals[key];
            return (
              <div key={key} className="py-4">
                <div className="mb-1.5 flex min-h-6 items-center justify-between gap-3 text-xs text-muted-foreground">
                  <label htmlFor={key} className="min-w-0 truncate">
                    {query && <span className="font-semibold text-brand">{sections[key.split(".")[0] as Section]} · </span>}
                    {locale === "ar" ? (edited ? `الأصلي: ${originals[key]}` : (roles[key.split(".").at(-1)!] ?? <span className="sr-only">{originals[key]}</span>)) : arabic[key]}
                  </label>
                  {edited && (
                    <button type="button" onClick={() => change(key, originals[key])} className="flex shrink-0 items-center gap-1 font-semibold text-brand hover:underline">
                      <RotateCcw className="h-3 w-3" />
                      النص الأصلي
                    </button>
                  )}
                </div>
                <textarea
                  id={key}
                  value={text}
                  lang={locale}
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  rows={1}
                  onChange={(event) => change(key, event.target.value)}
                  className={`${inputClass} field-sizing-content min-h-11 resize-none py-2.5 leading-relaxed ${key in changes ? "border-primary" : ""}`}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="sticky bottom-16 z-20 lg:bottom-0 -mx-4 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-sm md:-mx-8 md:px-8">
        <p role="status" className="me-auto text-sm">
          {result?.error ? (
            <span className="flex items-center gap-2 font-medium text-destructive">
              <CircleAlert className="h-4 w-4 shrink-0" />
              {result.error}
            </span>
          ) : result ? (
            <span className="flex items-center gap-2 font-medium text-success">
              <Check className="h-4 w-4 shrink-0" />
              تم الحفظ، والتعديل ظاهر في الموقع.
            </span>
          ) : count > 0 ? (
            <span className="text-muted-foreground">نصوص معدّلة لم تُحفظ: {count}</span>
          ) : null}
        </p>
        {count > 0 && (
          <button type="button" disabled={pending} onClick={() => setChanges({})} className={quietButton}>
            تراجع
          </button>
        )}
        <button disabled={pending || count === 0} className={primaryButton}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          حفظ التعديلات
        </button>
      </div>
    </form>
  );
}
