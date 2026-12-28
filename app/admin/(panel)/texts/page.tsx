import type { Metadata } from "next";
import Link from "next/link";
import { TextsEditor } from "@/components/admin/TextsEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { flatten, getDefaultMessages, getMessages, getTextOverrides } from "@/lib/data/texts";
import { languages } from "@/lib/languages";
import { asLocale } from "@/lib/seo";

export const metadata: Metadata = { title: "نصوص الموقع" };

export default async function TextsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  await requireAdmin();
  const locale = asLocale((await searchParams).lang ?? "ar");
  return (
    <>
      <PageHeader
        title="نصوص الموقع"
        lead="كل كلمة ثابتة في الموقع. الأجزاء بين الأقواس مثل {count} يملؤها الموقع تلقائيًا، فاتركها كما هي."
      />
      <nav aria-label="لغة النصوص" className="mb-5 flex gap-1 overflow-x-auto">
        {languages.map(({ value, name }) => (
          <Link
            key={value}
            href={`/admin/texts?lang=${value}`}
            aria-current={value === locale ? "page" : undefined}
            className={`flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors ${
              value === locale ? "bg-night text-white dark:bg-gold dark:text-night" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {name}
          </Link>
        ))}
      </nav>
      <TextsEditor
        key={locale}
        locale={locale}
        originals={flatten(await getDefaultMessages(locale))}
        overrides={await getTextOverrides(locale)}
        arabic={flatten(await getMessages("ar"))}
      />
    </>
  );
}
