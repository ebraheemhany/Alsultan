import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import type { Service } from "@/content/services";
import { Link } from "@/i18n/navigation";
import { asLocale } from "@/lib/seo";
import { useSite } from "@/lib/site";
import { SectionHeader } from "./SectionHeader";

const big = "min-h-96 lg:col-span-6 lg:row-span-2 lg:min-h-[42rem]";
const small = "min-h-80 lg:col-span-4";
const wide = "min-h-80 lg:col-span-10 lg:min-h-96";
const half = "min-h-80 lg:col-span-5 lg:min-h-96";

/** أول 3 خدمات كارت كبير وجنبه اتنين، والباقي اتنين في الصف */
function tileClass(index: number, total: number) {
  if (total < 3) return total === 1 ? wide : half;
  if (index < 3) return index === 0 ? big : small;
  const lonely = index === total - 1 && (total - 3) % 2 === 1;
  return lonely ? wide : half;
}

export function ServiceTiles({ services }: { services: Service[] }) {
  const t = useTranslations("Home");
  const locale = asLocale(useLocale());
  const { photo } = useSite();
  if (services.length === 0) return null;
  const tiles = services.toSorted((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <section className="container-page py-20 md:py-28">
      <SectionHeader title={t("servicesTitle")} />
      <div className="grid gap-4 md:gap-5 lg:grid-cols-10">
        {tiles.map(({ slug, name, tagline, image, imagePosition }, index) => (
          <Link
            key={slug}
            href={`/${slug}`}
            className={`group relative flex items-end overflow-hidden rounded-3xl text-white ${tileClass(index, tiles.length)}`}
          >
            <Image
              src={photo(image)}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 1216px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              style={{ objectPosition: imagePosition }}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <span className="relative flex w-full items-end justify-between gap-4 p-6 md:p-8">
              <span>
                <span className="block font-heading text-3xl font-semibold md:text-4xl">{name[locale]}</span>
                <span className="mt-2 block max-w-sm leading-relaxed text-white/90">{tagline[locale]}</span>
              </span>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-night transition-colors group-hover:bg-gold">
                <ArrowRight className="h-5 w-5 rtl:rotate-180" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
