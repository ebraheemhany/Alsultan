import { getTranslations } from "next-intl/server";
import { messageKeys, messageLocaleFor, type MessageLabels } from "./message";

/** نصوص رسالة الواتساب بلغة الشركة، بتتجهز على السيرفر */
export async function getMessageLabels(locale: string) {
  const t = await getTranslations({ locale: messageLocaleFor(locale), namespace: "Booking" });
  return Object.fromEntries(messageKeys.map((key) => [key, t(key)])) as MessageLabels;
}
