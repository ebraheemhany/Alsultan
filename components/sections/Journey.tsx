"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { featureIcons } from "@/components/serviceIcons";
import { VehicleCutout } from "@/components/fleet/VehicleImage";
import type { Feature } from "@/content/services";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";
import { FarSkyline, NearSkyline } from "./Skyline";

/** مكان الكشافين على صور العربيات الأصلية بالنسبة المئوية */
const lampsOf: Record<string, [number, number][]> = {
  "mercedes-e200": [[36, 57], [5, 57]],
  "mercedes-maybach": [[28.5, 61.5], [4.5, 62]],
  "wedding-limousine": [[57, 51.5], [94, 52.5]],
  "jetour-t2": [[54.5, 51], [86, 45]],
};

interface JourneyProps {
  title: string;
  features: Feature[];
  car: string;
  withPlane: boolean;
}

/**
 * مميزات الخدمة كرحلة من الغروب لليل: المشهد بيثبت والتمرير بيحرك المتغير --p من 0 لـ 1،
 * وكل الحركة في globals.css محسوبة منه. من غير جافاسكريبت أو مع تقليل الحركة بيظهر المشهد كامل.
 */
export function Journey({ title, features, car, withPlane }: JourneyProps) {
  const locale = asLocale(useLocale());
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const groundRef = useRef<HTMLSpanElement>(null);
  const { cars } = useSite();
  const facing = cars[car]?.facesRight ? 1 : -1;
  // الصورة المرفوعة من الداشبورد مكان كشافاتها مش معروف
  const lamps = cars[car]?.cutout ? [] : (lampsOf[car] ?? []);
  const half = Math.ceil(features.length / 2);

  useEffect(() => {
    const section = ref.current;
    const list = listRef.current;
    const ground = groundRef.current;
    if (!section || !list || !ground) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const free = ground.getBoundingClientRect().top - list.getBoundingClientRect().bottom;
      section.style.setProperty("--free", `${Math.round(free)}px`);
      if (isStill) return;
      const { top, height } = section.getBoundingClientRect();
      const pinned = height - window.innerHeight;
      // لو الشاشة قصيرة والمشهد مش مثبت، الحركة بتمشي مع دخول القسم
      const progress = pinned > 200 ? -top / pinned : 1 - top / (window.innerHeight * 0.7);
      section.style.setProperty("--p", Math.min(1, Math.max(0, progress)).toFixed(4));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section ref={ref} className="journey" style={{ "--facing": facing } as React.CSSProperties}>
      <div className="journey-stage bg-night text-white">
        <div aria-hidden="true" className="absolute inset-0">
          <span className="journey-dusk absolute inset-0" />
          <span className="journey-nightfall journey-night absolute inset-0" />
          <span className="journey-stars journey-night absolute inset-x-0 top-0 h-3/5" />
          <span className="journey-sun absolute left-1/2 rounded-full" />
          {withPlane && (
            <span className="journey-plane absolute left-1/2">
              <svg viewBox="0 0 200 70" className={`w-28 md:w-44 ${facing < 0 ? "-scale-x-100" : ""}`}>
                <path d="M14 34 L4 6 H18 L38 28 Z" fill="var(--color-gold)" />
                <path d="M10 32 Q14 26 40 26 H158 Q184 27 194 38 Q190 46 164 47 H52 Q22 46 10 32 Z" fill="#f4f8f8" />
                <path d="M104 40 L64 64 H78 L132 40 Z" fill="#b9cdd0" />
                <path d="M20 33 L2 40 H12 L38 34 Z" fill="#b9cdd0" />
                <path d="M172 31 Q181 32 186 36 H172 Z" fill="#0a2a33" />
                <path d="M50 33.5 H162" stroke="#0a2a33" strokeWidth="3" strokeDasharray="3 5" />
              </svg>
            </span>
          )}
          <span className="journey-far absolute left-1/2">
            <FarSkyline />
          </span>
          <span className="journey-near absolute left-1/2">
            <NearSkyline />
          </span>
          <span ref={groundRef} className="journey-ground absolute inset-x-0 bottom-0 overflow-hidden">
            <span className="journey-lane absolute top-[44%] h-1" />
          </span>
          <div className="journey-car absolute left-1/2">
            {lamps.length > 0 && <span className="journey-beam journey-night absolute" />}
            <VehicleCutout slug={car} alt="" sizes="(max-width: 1024px) 88vw, 620px" />
            {lamps.map(([x, y]) => (
              <span
                key={x}
                className="journey-lamp journey-night absolute rounded-full"
                style={{ left: `${x}%`, top: `${y}%` }}
              />
            ))}
          </div>
        </div>

        <div className="container-page relative pt-26 md:pt-30">
          <h2 className="text-center text-4xl leading-tight md:text-5xl xl:text-6xl rtl:leading-[1.35]">{title}</h2>
          <ul
            ref={listRef}
            className="mt-6 grid grid-flow-col grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-8 lg:mt-12 lg:grid-cols-[17rem_17rem] lg:justify-between lg:gap-y-9"
            style={{ gridTemplateRows: `repeat(${half}, auto)` }}
          >
            {features.map((feature, index) => {
              const Icon = featureIcons[feature.icon];
              return (
                <li
                  key={index}
                  className={`journey-stop flex items-center gap-2 sm:gap-3 lg:gap-4 ${
                    index >= half ? "lg:flex-row-reverse lg:text-end" : ""
                  }`}
                  style={{ "--at": (index + 0.4) / (features.length + 0.4) } as React.CSSProperties}
                >
                  <span className="relative flex h-8.5 w-8.5 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/45 bg-night/60 lg:h-14 lg:w-14">
                    <Icon className="h-4.5 w-4.5 lg:h-6 lg:w-6" />
                    <span className="journey-lit absolute -inset-px flex items-center justify-center rounded-full bg-gold text-night">
                      <Icon className="h-4.5 w-4.5 lg:h-6 lg:w-6" />
                    </span>
                  </span>
                  <span className="min-w-0 font-heading text-[0.9375rem] leading-snug font-semibold wrap-anywhere hyphens-auto text-shadow-[0_1px_10px_#0a2a33] sm:text-base lg:text-2xl lg:leading-snug">
                    {feature[locale]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
