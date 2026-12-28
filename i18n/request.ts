import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getSiteMessages } from "@/lib/data/site";
import { getMessages } from "@/lib/data/texts";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    // Site بيوصل للمكونات عن طريق useSite في lib/site.ts
    messages: { ...(await getMessages(locale)), Site: { ...(await getSiteMessages()) } },
  };
});
