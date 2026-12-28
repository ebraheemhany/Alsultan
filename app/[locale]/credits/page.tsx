import { getTranslations, setRequestLocale } from "next-intl/server";
import { credits } from "@/content/credits";
import { asLocale, buildMetadata, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata({
    locale,
    path: "/credits",
    title: t("Nav.credits"),
    description: t("Credits.metaDescription"),
  });
}

export default async function CreditsPage({ params }: LocaleParams) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = asLocale(rawLocale);
  const t = await getTranslations();
  const linkClass = "text-brand underline underline-offset-4 hover:no-underline";
  return (
    <article className="container-page max-w-3xl py-12 md:py-18">
      <h1 className="text-4xl leading-tight md:text-5xl rtl:leading-[1.35]">{t("Nav.credits")}</h1>
      <p className="mt-5 leading-relaxed text-muted-foreground">{t("Credits.intro")}</p>
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {credits.map(({ title, file, author, license }) => (
          <li key={file} className="py-4">
            <p className="font-semibold">{title[locale]}</p>
            <p dir="ltr" className="mt-1 text-sm break-words text-muted-foreground rtl:text-right">
              <a
                href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {file}
              </a>
              {` · ${author} · `}
              <a
                href={`https://creativecommons.org/licenses/${license}/`}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                CC {license.toUpperCase().replace("/", " ")}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
