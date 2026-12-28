import { getTranslations, setRequestLocale } from "next-intl/server";
import { Cta } from "@/components/sections/Cta";
import { PageHero } from "@/components/sections/PageHero";
import { asLocale, buildMetadata, type LocaleParams } from "@/lib/seo";
import { getSite } from "@/lib/data/site";
import { phoneHref, whatsappLink } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  const { phone } = await getSite();
  return buildMetadata({
    locale,
    path: "/contact-us",
    title: t("metaTitle"),
    // من غير العلامتين دول الرقم بيتقلب جوه الكلام العربي
    description: t("metaDescription", { phone: asLocale(locale) === "ar" ? `\u2066${phone}\u2069` : phone }),
  });
}

export default async function ContactPage({ params }: LocaleParams) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("Contact");
  const tCommon = await getTranslations("Common");
  const site = await getSite();
  const social = [
    { label: "Instagram", href: site.social.instagram },
    { label: "Facebook", href: site.social.facebook },
    { label: "TikTok", href: site.social.tiktok },
    { label: "Snapchat", href: site.social.snapchat },
  ].filter(({ href }) => href);
  const linkClass = "text-brand underline-offset-8 hover:underline";
  const external = { target: "_blank", rel: "noopener noreferrer" };

  const rows = [
    {
      title: t("whatsappTitle"),
      content: (
        <a href={whatsappLink(site.whatsapp, tCommon("whatsappGeneral"))} {...external} className={linkClass}>
          {tCommon("whatsapp")}
        </a>
      ),
    },
    {
      title: t("phoneTitle"),
      content: (
        <a href={phoneHref(site.phone)} dir="ltr" className={linkClass}>
          {site.phone}
        </a>
      ),
    },
    { title: t("hoursTitle"), content: t("hours") },
    { title: t("addressTitle"), content: t("address") },
    ...(social.length > 0
      ? [
          {
            title: t("socialTitle"),
            content: (
              <span className="flex flex-wrap gap-x-6">
                {social.map(({ label, href }) => (
                  <a key={label} href={href} {...external} className={linkClass}>{label}</a>
                ))}
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        lead={t("lead")}
        image="cairo"
      />
      <dl className="container-page grid gap-5 py-16 sm:grid-cols-2 md:py-24 lg:grid-cols-6">
        {rows.map(({ title, content }, index) => (
          <div
            key={title}
            className={`rounded-3xl bg-secondary p-6 sm:max-lg:last:odd:col-span-2 md:p-8 ${
              index < 2 || rows.length === 4 ? "lg:col-span-3" : "lg:col-span-2"
            }`}
          >
            <dt className="text-sm text-muted-foreground">{title}</dt>
            <dd className="mt-2 font-heading text-2xl leading-snug font-semibold">{content}</dd>
          </div>
        ))}
      </dl>
      <Cta />
    </>
  );
}
