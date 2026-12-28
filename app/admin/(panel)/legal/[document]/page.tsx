import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LegalEditor } from "@/components/admin/LegalEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getLegalSource, legalDefaults, type LegalKey } from "@/lib/data/legal";

export const metadata: Metadata = { title: "الشروط والخصوصية" };

const documents: { key: LegalKey; label: string }[] = [
  { key: "terms", label: "الشروط والأحكام" },
  { key: "privacy", label: "سياسة الخصوصية" },
];

export default async function LegalPage({ params }: { params: Promise<{ document: string }> }) {
  await requireAdmin();
  const { document } = await params;
  if (!Object.hasOwn(legalDefaults, document)) notFound();
  const key = document as LegalKey;
  return (
    <>
      <PageHeader title="الشروط والخصوصية">
        <nav className="flex gap-1 rounded-full border border-border p-1">
          {documents.map((item) => (
            <Link
              key={item.key}
              href={`/admin/legal/${item.key}`}
              aria-current={item.key === key ? "page" : undefined}
              className={`flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors ${
                item.key === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </PageHeader>
      <LegalEditor key={key} document={key} content={await getLegalSource(key)} />
    </>
  );
}
