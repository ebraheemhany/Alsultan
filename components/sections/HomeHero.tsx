"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Pause, Play } from "lucide-react";
import { SearchBar } from "@/components/booking/SearchBar";
import type { Vehicle } from "@/lib/data/fleet";
import { useSite } from "@/lib/site";

const slides = [
  { key: "giza", position: "object-[65%_100%]" },
  { key: "felucca", position: "object-center" },
  { key: "philae", position: "object-center" },
] as const;

export function HomeHero({ vehicles }: { vehicles: Vehicle[] }) {
  const t = useTranslations("Home");
  const { photo } = useSite();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((active + 1) % slides.length), 7000);
    return () => clearTimeout(timer);
  }, [playing, active]);

  const PlayIcon = playing ? Pause : Play;

  return (
    <section className="relative isolate flex flex-col justify-end overflow-clip text-white md:min-h-[min(40rem,80svh)]">
      <div className="absolute inset-0 -z-20 bg-night">
        {slides.map(({ key, position }, index) => (
          <Image
            key={key}
            src={photo(key)}
            alt=""
            fill
            sizes="100vw"
            preload={index === 0}
            className={`object-cover transition-opacity duration-[1600ms] ${position} ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-black/45" />

      <div className="container-page pt-28 pb-6 md:pt-32 md:pb-10">
        <h1 className="text-4xl leading-[1.15] md:text-5xl lg:text-6xl rtl:leading-[1.35]">{t("title")}</h1>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <p className="max-w-xl leading-relaxed text-white/90 md:text-lg">{t("lead")}</p>
          <div className="flex items-center gap-4 text-sm text-white">
            <button
              type="button"
              aria-label={t(playing ? "pauseSlides" : "playSlides")}
              onClick={() => setPlaying(!playing)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 transition-colors hover:bg-white/15"
            >
              <PlayIcon className="h-3.5 w-3.5 fill-current" />
            </button>
            {slides.map(({ key }, index) => (
              <button
                key={key}
                type="button"
                aria-current={index === active}
                onClick={() => setActive(index)}
                className={`border-b py-1.5 transition-colors ${
                  index === active
                    ? "border-white"
                    : "border-transparent text-white/75 hover:text-white max-md:hidden"
                }`}
              >
                {t(`slides.${key}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="container-page pb-6 md:pb-8">
        <SearchBar vehicles={vehicles} />
      </div>
    </section>
  );
}
