import Image from "next/image";
import { useSite } from "@/lib/site";

export function PageHero({
  eyebrow,
  title,
  lead,
  image,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  /** اسم صورة من public/image/photo أو رابط صورة مرفوعة */
  image: string;
  /** لوحة الحجز. بتركب على آخر الصورة، والصورة بتقصر مع الشاشة عشان اللوحة تبان كاملة من غير تمرير */
  children?: React.ReactNode;
}) {
  const { photo } = useSite();
  return (
    <>
      <section
        className={`relative isolate flex items-end overflow-hidden bg-night text-white ${
          children ? "min-h-[26rem] md:min-h-[min(40rem,100svh-20rem)]" : "min-h-[32rem] md:min-h-[40rem]"
        }`}
      >
        <Image
          src={photo(image)}
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-[60%_50%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/30 to-black/45" />
        <div className={`container-page ${children ? "pt-24 pb-20" : "pt-32 pb-24 md:pb-28"}`}>
          <p className="text-white/90">{eyebrow}</p>
          <h1
            className={`mt-3 max-w-3xl text-4xl leading-[1.15] md:leading-[1.12] rtl:leading-[1.35] rtl:md:leading-[1.3] ${
              children
                ? "md:text-5xl md:[@media(height>=52rem)]:text-6xl ltr:md:[@media(height<44rem)]:text-4xl"
                : "md:text-6xl"
            }`}
          >
            {title}
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-white/90 md:text-lg">{lead}</p>
        </div>
      </section>
      {children && <div className="container-page relative z-10 -mt-12">{children}</div>}
    </>
  );
}
