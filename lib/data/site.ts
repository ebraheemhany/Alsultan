import "server-only";
import { cache } from "react";
import { defaultVehicles } from "@/content/fleet";
import { defaultSite, type SiteMessages, type SiteSettings } from "@/lib/site";
import { getVehicleItems } from "./fleet";
import { getSetting } from "./items";

export const getSite = async (): Promise<SiteSettings> => ({
  ...defaultSite,
  ...(await getSetting<Partial<SiteSettings>>("site", {})),
});

const withDefaultCutout = new Set(defaultVehicles.map(({ slug }) => slug));

export const getSiteMessages = cache(async (): Promise<SiteMessages> => ({
  ...(await getSite()),
  cars: Object.fromEntries(
    (await getVehicleItems()).map(({ slug, data: { cutout, images, facesRight } }) => [
      slug,
      // من غير صورة مفرّغة بتظهر الصورة العادية
      { cutout: cutout || (withDefaultCutout.has(slug) ? undefined : images[0]), facesRight },
    ]),
  ),
}));
