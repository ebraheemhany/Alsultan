import { getTranslations, setRequestLocale } from "next-intl/server";
import { Cta } from "@/components/sections/Cta";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { getFleet } from "@/lib/data/fleet";
import { getSite } from "@/lib/data/site";
import { buildMetadata, type LocaleParams } from "@/lib/seo";

const cardClass = "rounded-3xl bg-secondary p-6 md:p-8";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return buildMetadata({
    locale,
    path: "/about-us",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage({ params }: LocaleParams) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("About");
  // "10 سنين خبرة" و"5000 رحلة في السنة" يتضافوا هنا بعد تأكيد العميل
  const stats = [
    { value: (await getFleet()).length, label: t("stats.vehicles") },
    { value: (await getSite()).cities, label: t("stats.cities") },
    { value: 24, label: t("stats.hours") },
  ];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} image="philae" />
      <div className="container-page space-y-5 pt-16 md:pt-24">
        <dl className="grid gap-x-8 gap-y-8 pb-8 sm:grid-cols-3">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse border-t-2 border-gold pt-5">
              <dt className="mt-1 text-muted-foreground">{label}</dt>
              <dd className="font-sans text-6xl font-bold text-brand">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-5 md:grid-cols-2">
          {(["mission", "vision"] as const).map((key) => (
            <section key={key} className={cardClass}>
              <h2 className="text-3xl leading-snug">{t(`${key}Title`)}</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground md:text-lg">{t(key)}</p>
            </section>
          ))}
        </div>
      </div>
      <section className="container-page py-20 md:py-28">
        <SectionHeader title={t("valuesTitle")} />
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {(["quality", "safety", "professional", "trust"] as const).map((key) => (
            <div key={key} className="border-t-2 border-gold pt-5">
              <h3 className="text-2xl leading-snug">{t(`values.${key}.title`)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t(`values.${key}.text`)}</p>
            </div>
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
