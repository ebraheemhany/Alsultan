"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { faqIcons } from "@/components/serviceIcons";
import { SEAL } from "@/components/layout/Brand";
import type { FaqItem } from "@/content/services";
import { Link } from "@/i18n/navigation";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";

const STEP = 132;
const EDGE = 72;
const HEIGHT = 300;
/** المحطات فوق وتحت بالتبادل، والطريق مكمل 12 محطة برة الشاشة من الناحيتين */
const yAt = (index: number) => (index % 2 === 0 ? 115 : 185);

function roadPath(from: number, to: number, xAt: (index: number) => number) {
  let path = `M ${xAt(from)} ${yAt(from)}`;
  for (let i = from + 1; i <= to; i++) {
    const middle = (xAt(i - 1) + xAt(i)) / 2;
    path += ` C ${middle} ${yAt(i - 1)} ${middle} ${yAt(i)} ${xAt(i)} ${yAt(i)}`;
  }
  return path;
}

export function Faq({ title, items }: { title: string; items: (FaqItem & { image: string })[] }) {
  const t = useTranslations("Faq");
  const tCommon = useTranslations("Common");
  const locale = asLocale(useLocale());
  const [active, setActive] = useState(0);
  const { photo, whatsappUrl } = useSite();

  const last = items.length - 1;
  const width = last * STEP + EDGE * 2;
  const xAt = (index: number) => (locale === "ar" ? width - EDGE - index * STEP : EDGE + index * STEP);
  const wholeRoad = roadPath(-12, last + 12, xAt);
  const stops = roadPath(0, last, xAt);
  const progress = last > 0 ? (active / last) * 100 : 0;
  const item = items[active];
  const ActiveIcon = faqIcons[item.icon];

  const go = (index: number, button: HTMLElement) => {
    setActive(index);
    button.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  return (
    <section className="overflow-hidden bg-night py-20 text-white">
      <h2 className="container-page text-center text-4xl leading-tight md:text-5xl rtl:leading-[1.35]">{title}</h2>
      <div className="mt-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-fit min-w-full justify-center overflow-hidden px-6">
          <ol className="relative shrink-0" style={{ width, height: HEIGHT }}>
            <svg
              viewBox={`0 0 ${width} ${HEIGHT}`}
              width={width}
              height={HEIGHT}
              fill="none"
              aria-hidden="true"
              className="absolute inset-0 overflow-visible"
            >
              <defs>
                <linearGradient id="faq-headlights" x1="30" x2="78" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fff3d0" stopOpacity="0.75" />
                  <stop offset="1" stopColor="#fff3d0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={wholeRoad} stroke="#1d4550" strokeWidth="42" />
              <path d={wholeRoad} stroke="#113640" strokeWidth="37" />
              <path d={wholeRoad} stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="12 12" />
              <path
                d={stops}
                pathLength="100"
                stroke="var(--color-gold)"
                strokeWidth="4"
                strokeDasharray="100 100"
                strokeDashoffset={100 - progress}
                className="transition-[stroke-dashoffset] duration-1000 ease-in-out"
              />
              <g
                className="transition-[offset-distance] duration-1000 ease-in-out"
                style={{ offsetPath: `path("${stops}")`, offsetDistance: `${progress}%` }}
              >
                <path d="M30 -9 L78 -20 L78 20 L30 9 Z" fill="url(#faq-headlights)" />
                <rect x="-31" y="-14" width="62" height="28" rx="10" fill="var(--color-gold)" />
                <path d="M8 -11 q8 11 0 22 h-5 v-22 Z" fill="#0a2a33" />
                <path d="M-21 -10 q-4 10 0 20 h5 v-20 Z" fill="#0a2a33" />
                <rect x="-14" y="-10" width="15" height="20" rx="3" fill="#f3d9a4" />
                <rect x="26" y="-11" width="4" height="6" rx="2" fill="#fff" />
                <rect x="26" y="5" width="4" height="6" rx="2" fill="#fff" />
              </g>
            </svg>
            {items.map(({ q, label, icon }, index) => {
              const Icon = faqIcons[icon];
              const isActive = index === active;
              const above = index % 2 === 0;
              return (
                <li
                  key={index}
                  className="absolute w-32 -translate-x-1/2"
                  style={{ left: xAt(index), [above ? "bottom" : "top"]: 211 }}
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-label={q[locale]}
                    onClick={(event) => go(index, event.currentTarget)}
                    className={`group flex w-full items-center gap-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
                      above ? "flex-col" : "flex-col-reverse"
                    } ${isActive ? "text-gold" : "text-white/75 hover:text-white"}`}
                  >
                    <span className="whitespace-nowrap">{label[locale]}</span>
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition-[background-color,border-color,color,scale] duration-300 ${
                        isActive
                          ? "scale-110 border-gold bg-gold text-night"
                          : "border-white/30 bg-night group-hover:border-gold group-hover:text-gold"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="container-page mt-6">
        <article className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white text-night shadow-2xl shadow-black/40 lg:min-h-[22rem] lg:grid-cols-[21rem_1fr_14rem]">
          <div className="relative min-h-52 overflow-hidden">
            <Image
              key={item.image}
              src={photo(item.image)}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 336px"
              className="animate-in object-cover duration-700 fade-in zoom-in-105"
            />
          </div>
          <div aria-live="polite" className="flex overflow-hidden">
            <div
              key={active}
              className="flex animate-in flex-col justify-center p-6 duration-700 fade-in md:p-10 ltr:slide-in-from-right-12 rtl:slide-in-from-left-12"
            >
              <h3 className="text-2xl leading-snug md:text-3xl xl:text-4xl xl:leading-tight rtl:leading-[1.45]">{item.q[locale]}</h3>
              <p className="mt-4 max-w-xl leading-relaxed text-night/80 md:text-lg md:leading-relaxed">{item.a[locale]}</p>
              <Link
                href="/booking"
                className="mt-6 inline-flex h-12 items-center gap-2.5 self-start rounded-full bg-gold px-6 font-semibold text-night transition-colors hover:bg-night hover:text-white"
              >
                {tCommon("bookNow")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-between gap-4 border-t-2 border-dashed border-night/20 bg-gold/15 p-6 lg:flex-col lg:border-s-2 lg:border-t-0 lg:py-8">
            <span className="absolute -start-4 -top-4 h-8 w-8 rounded-full bg-night" />
            <span className="absolute -end-4 -top-4 h-8 w-8 rounded-full bg-night lg:-start-4 lg:end-auto lg:top-auto lg:-bottom-4" />
            <Image src={SEAL} alt="" width={72} height={72} className="max-lg:w-12" />
            <p className="flex items-center gap-2 text-center font-heading text-lg font-semibold lg:flex-col lg:gap-3 lg:text-xl">
              <ActiveIcon className="h-6 w-6 lg:h-8 lg:w-8" />
              {item.label[locale]}
            </p>
            <div className="flex gap-2">
              {[-1, 1].map((step) => {
                const target = items[active + step];
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={!target}
                    aria-label={target?.q[locale] ?? t(step < 0 ? "previous" : "next")}
                    onClick={() => setActive(active + step)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-night/30 text-night transition-colors enabled:hover:bg-night enabled:hover:text-white disabled:opacity-30"
                  >
                    <ArrowRight className={`h-5 w-5 ${step < 0 ? "ltr:rotate-180" : "rtl:rotate-180"}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </article>
        <p className="mt-8 text-center text-white/75">
          {t("notFound")}{" "}
          <a
            href={whatsappUrl(tCommon("whatsappGeneral"))}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold underline underline-offset-4 hover:text-white"
          >
            {tCommon("chat")}
          </a>
        </p>
      </div>
    </section>
  );
}
