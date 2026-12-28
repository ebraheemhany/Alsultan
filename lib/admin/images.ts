import { defaultSite, type SitePhoto } from "@/lib/site";
import type { Vehicle } from "@/lib/data/fleet";

/** روابط المعاينة في الداشبورد، بنفس قواعد الموقع */
export const photoUrl = (name: string, photos: Partial<Record<string, string>> = defaultSite.photos) =>
  !name ? "" : name.startsWith("/") ? name : (photos[name as SitePhoto] ?? `/image/photo/${name}.webp`);
export const destinationUrl = (name: string) => (!name ? "" : name.startsWith("/") ? name : `/image/dest/${name}.webp`);
/** hasOriginal: العربية من الأسطول الأصلي وليها صور في public/image */
export const cutoutUrl = ({ slug, cutout, images }: Vehicle, hasOriginal: boolean) =>
  cutout || (hasOriginal ? `/image/cutout/${slug}.webp` : (images[0] ?? ""));
