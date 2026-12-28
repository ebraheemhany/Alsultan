import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { LegalDocument } from "@/content/legal";
import { asLocale, buildMetadata } from "@/lib/seo";

export function legalMetadata(document: LegalDocument, path: string, locale: string): Promise<Metadata> {
  return buildMetadata({
    locale,
    path,
    title: document.title[asLocale(locale)],
    description: document.metaDescription[asLocale(locale)],
  });
}

export async function LegalPage({ document, locale: rawLocale }: { document: LegalDocument; locale: string }) {
  setRequestLocale(rawLocale);
  const locale = asLocale(rawLocale);
  const t = await getTranslations("Legal");
  return (
    <article className="container-page max-w-3xl py-12 md:py-18">
      <h1 className="text-4xl leading-tight md:text-5xl rtl:leading-[1.35]">{document.title[locale]}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("updated")}</p>
      <p className="mt-6 text-lg leading-relaxed">{document.intro[locale]}</p>
      {document.sections.map(({ title, text }, index) => (
        <section key={index} className="mt-9">
          <h2 className="text-2xl leading-snug">{title[locale]}</h2>
          <p className="mt-2 leading-loose text-muted-foreground">{text[locale]}</p>
        </section>
      ))}
    </article>
  );
}
