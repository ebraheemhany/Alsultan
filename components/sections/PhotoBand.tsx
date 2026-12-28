import Image from "next/image";
import { useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa6";
import { useSite } from "@/lib/site";

export function PhotoBand() {
  const t = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const { photo, whatsappUrl } = useSite();
  return (
    <section className="relative isolate flex min-h-[36rem] items-center overflow-hidden bg-night text-white md:min-h-[44rem]">
      <Image src={photo("nile")} alt="" fill sizes="100vw" className="-z-20 object-cover object-[45%_50%]" />
      <div className="absolute inset-0 -z-10 bg-black/45" />
      <div className="container-page py-20 text-center">
        <h2 className="mx-auto max-w-4xl text-5xl leading-[1.15] md:text-7xl md:leading-[1.12] rtl:leading-[1.35] rtl:md:leading-[1.3]">
          {t("bandTitle")}
        </h2>
        <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-white/90 md:text-xl md:leading-relaxed">{t("bandText")}</p>
        <a
          href={whatsappUrl(tCommon("whatsappGeneral"))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-white px-9 font-semibold text-night transition-colors hover:bg-gold"
        >
          <FaWhatsapp className="h-5 w-5" />
          {tCommon("chat")}
        </a>
      </div>
    </section>
  );
}
