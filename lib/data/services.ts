import "server-only";
import { cache } from "react";
import { defaultServices, type Service } from "@/content/services";
import { fillLocales, getItems } from "./items";

export const getServiceItems = () => getItems("services", defaultServices);

export const getServices = cache(async (): Promise<Service[]> =>
  (await getServiceItems()).filter(({ published }) => published).map(({ data }) => fillLocales(data)),
);

export const getService = async (slug: string) => (await getServices()).find((service) => service.slug === slug) ?? null;

/** اللي الهيدر والفوتر محتاجينه بس، عشان مايتبعتش محتوى الخدمات كله للمتصفح */
export type ServiceLink = Pick<Service, "slug" | "name" | "shortName" | "icon" | "inNav">;
export const getServiceLinks = async (): Promise<ServiceLink[]> =>
  (await getServices()).map(({ slug, name, shortName, icon, inNav }) => ({ slug, name, shortName, icon, inNav }));
