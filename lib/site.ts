import { useMessages } from "next-intl";

/** صور الموقع اللي الداشبورد بتقدر تبدلها. الأسماء من public/image/photo */
export const SITE_PHOTOS = ["giza", "felucca", "philae", "nile", "limousine", "driver"] as const;
export type SitePhoto = (typeof SITE_PHOTOS)[number];

/** بيانات الشركة، وبتتعدل من إعدادات الداشبورد */
export interface SiteSettings {
  /** أرقام بس بكود الدولة */
  whatsapp: string;
  /** زي ما بيتكتب للعميل: +20 122 023 6892 */
  phone: string;
  /** الرابط الفاضي مابيظهرش */
  social: { facebook: string; instagram: string; tiktok: string; snapchat: string };
  /** عدد المدن في صفحة من نحن */
  cities: number;
  photos: Partial<Record<SitePhoto, string>>;
}

export const defaultSite: SiteSettings = {
  whatsapp: "201220236892",
  phone: "+20 122 023 6892",
  social: {
    facebook: "https://www.facebook.com/share/1FfArjnEiZ/",
    instagram: "https://www.instagram.com/al_sultan_limousine",
    tiktok: "",
    snapchat: "",
  },
  cities: 15,
  photos: {},
};

/** اللي بيوصل للصفحات جوه الرسايل: الإعدادات، وصور العربيات اللي مش من public/image/cutout */
export interface SiteMessages extends SiteSettings {
  cars: Record<string, { cutout?: string; facesRight: boolean }>;
}

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** رابط واتساب، ولو فيه رسالة بتتكتب جاهزة عند العميل */
export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/** بيشتغل في مكونات السيرفر والمتصفح، لأن الإعدادات بتتبعت مع نصوص الصفحة (i18n/request.ts) */
export function useSite() {
  const site = useMessages().Site as unknown as SiteMessages;
  return {
    ...site,
    phoneHref: phoneHref(site.phone),
    whatsappUrl: (message?: string) => whatsappLink(site.whatsapp, message),
    /** اسم صورة من public/image/photo أو رابط صورة مرفوعة */
    photo: (name: string) =>
      name.startsWith("/") ? name : (site.photos[name as SitePhoto] ?? `/image/photo/${name}.webp`),
  };
}
