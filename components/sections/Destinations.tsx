"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import type { Destination } from "@/content/destinations";
import { Link } from "@/i18n/navigation";
import { asLocale } from "@/lib/seo";
import { SectionHeader } from "./SectionHeader";

export function Destinations({ destinations }: { destinations: Destination[] }) {
  const t = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const [active, setActive] = useState(destinations.find(({ slug }) => slug === "sharm")?.slug ?? destinations[0]?.slug);
  if (destinations.length === 0) return null;

  return (
    <section className="bg-night py-20 text-white [--muted-foreground:rgb(255_255_255/0.75)] md:py-28">
      <div className="container-page">
        <SectionHeader title={t("destinationsTitle")} lead={t("destinationsLead")}>
          <Link
            href="/intercity-travel"
            className="flex h-12 items-center rounded-full border border-gold px-7 font-semibold text-gold transition-colors hover:bg-gold hover:text-night"
          >
            {t("destinationsAll")}
          </Link>
        </SectionHeader>
        <ul className="flex h-[47rem] flex-col gap-2 lg:h-[38rem] lg:flex-row lg:gap-3">
          {destinations.map(({ slug, image, name, tagline }) => {
            const isOpen = slug === active;
            return (
              <li
                key={slug}
                onMouseEnter={() => setActive(slug)}
                className={`group relative min-h-14 min-w-0 basis-0 overflow-hidden rounded-2xl transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:rounded-3xl ${
                  isOpen ? "grow-[7] lg:grow-[9]" : "grow"
                }`}
              >
                <span className="absolute inset-x-0 top-1/2 h-96 -translate-y-1/2 lg:h-full">
                  <Image
                    src={image.startsWith("/") ? image : `/image/dest/${image}.webp`}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                  />
                </span>
                <span
                  className={`absolute inset-0 bg-night/65 transition-opacity duration-500 ${
                    isOpen ? "opacity-0" : "group-hover:opacity-40"
                  }`}
                />
                <span
                  className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent transition-opacity duration-500 ${
                    isOpen ? "" : "opacity-0"
                  }`}
                />
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setActive(slug)}
                  className={`absolute inset-0 flex items-center px-5 font-heading text-xl font-semibold text-white transition-opacity duration-300 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold lg:items-end lg:justify-center lg:px-0 lg:pb-8 lg:text-2xl ${
                    isOpen ? "opacity-0" : "delay-200"
                  }`}
                >
                  <span className="whitespace-nowrap lg:[writing-mode:vertical-rl] ltr:lg:rotate-180">
                    {name[locale]}
                  </span>
                </button>
                <div
                  inert={!isOpen}
                  className={`absolute start-0 bottom-0 w-[calc(100vw-2rem)] max-w-xl p-6 text-white transition-[opacity,translate] duration-500 lg:w-[34rem] lg:p-10 ${
                    isOpen ? "delay-200" : "translate-y-4 opacity-0"
                  }`}
                >
                  <h3 className="text-4xl leading-tight lg:text-6xl lg:leading-tight rtl:leading-[1.35]">{name[locale]}</h3>
                  <p className="mt-2 lg:text-lg">{tagline[locale]}</p>
                  <p className="mt-2 hidden text-white/80 lg:block">{t("destinationFeatures")}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-7">
                    <Link
                      href={{ pathname: "/booking", query: { type: "intercity", to: slug } }}
                      className="flex h-12 items-center gap-2 rounded-full bg-gold px-6 font-semibold text-night transition-colors after:absolute after:inset-0 hover:bg-white"
                    >
                      {tCommon("bookNow")}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                    <p className="text-sm text-white/90">{t("destinationPrice")}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
