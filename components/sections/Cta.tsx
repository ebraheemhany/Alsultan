import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { VehicleCutout } from "@/components/fleet/VehicleImage";
import type { TripType } from "@/lib/booking/types";
import { useSite } from "@/lib/site";

export function Cta({ tripType, car = "mercedes-e200" }: { tripType?: TripType; car?: string }) {
  const t = useTranslations("Cta");
  const { phone, phoneHref } = useSite();
  // رقم الشركة مكتوب على لوحة عربية، بالشكل المحلي: 0122 0236892
  const digits = phone.replace(/\D/g, "").replace(/^20(?=1\d{9}$)/, "0");
  const plate = { code: digits.slice(0, 4), number: digits.slice(4) };
  return (
    <section className="relative overflow-x-clip bg-linear-to-b from-night to-[#14606d] text-white">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-night from-30% to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-14 bg-night md:h-20">
        <div className="mt-6 border-t-2 border-dashed border-gold/60 md:mt-9" />
      </div>
      <div className="container-page relative grid grid-cols-1 gap-x-10 pt-16 md:pt-24 lg:grid-cols-2 lg:items-end">
        <div className="relative z-10 lg:pb-36">
          <h2 className="text-4xl leading-tight md:text-6xl md:leading-[1.15] rtl:leading-[1.35] rtl:md:leading-[1.3]">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-white/85 md:text-lg">{t("text")}</p>
          <div className="mt-8 flex flex-col items-start gap-6">
            <a
              href={phoneHref}
              aria-label={`${t("callLabel")} ${phone}`}
              className="group w-full max-w-md overflow-hidden rounded-xl border-4 border-night bg-white text-night shadow-[0_18px_30px_-12px_rgba(10,42,51,0.55)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <span className="flex items-center justify-between bg-night px-4 pt-1 pb-2 text-sm font-semibold text-white">
                {t("callLabel")}
                <Phone className="h-4 w-4 text-gold" />
              </span>
              <span
                aria-hidden="true"
                dir="ltr"
                className="flex items-stretch font-sans text-[clamp(1.35rem,6.8vw,2.4rem)] leading-none font-bold"
              >
                <span className="flex items-center gap-1 border-e-4 border-night px-3 sm:gap-1.5 sm:px-4">
                  {[...plate.code].map((digit, index) => (
                    <span key={index}>{digit}</span>
                  ))}
                </span>
                <span className="flex flex-1 justify-between px-3 py-4 sm:px-5">
                  {[...plate.number].map((digit, index) => (
                    <span key={index}>{digit}</span>
                  ))}
                </span>
              </span>
            </a>
            <Link
              href={{ pathname: "/booking", query: tripType ? { type: tripType } : {} }}
              className="flex min-h-13 items-center gap-2 rounded-full bg-gold px-8 py-3 font-semibold text-night transition-opacity hover:opacity-90"
            >
              {t("book")}
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="relative mt-10 pb-3 md:pb-5 lg:mt-0">
          <div className="absolute -inset-x-1/3 top-0 bottom-[8%] bg-[radial-gradient(closest-side,rgba(232,146,68,0.8),rgba(226,140,70,0.28)_55%,transparent)]" />
          <p
            dir="ltr"
            className="rise-in relative bg-linear-to-b from-[#fbe9bf] to-gold bg-clip-text text-center font-sans text-[clamp(8rem,38vw,18rem)] leading-[0.95] font-extrabold tracking-tighter whitespace-nowrap text-transparent lg:text-[clamp(11rem,18vw,16rem)]"
          >
            24/7
          </p>
          <Image
            src="/image/cutout/pyramids.webp"
            alt=""
            width={1330}
            height={439}
            className="relative -mx-[16%] -mt-[14%] h-auto w-[132%] max-w-none"
          />
          <div className="drive-in relative mx-auto -mt-[31%] aspect-[1280/751] w-full max-w-2xl">
            <VehicleCutout slug={car} alt="" sizes="(max-width: 700px) 100vw, 672px" />
          </div>
        </div>
      </div>
    </section>
  );
}
