import "server-only";
import type { Locale } from "@/i18n/routing";
import { getSetting } from "./items";

export type Messages = { [key: string]: string | Messages };
/** النصوص اللي اتعدلت من الداشبورد: "Home.title" ← النص الجديد */
export type TextOverrides = Record<string, string>;

export const getDefaultMessages = async (locale: Locale): Promise<Messages> =>
  (await import(`../../i18n/messages/${locale}.json`)).default;

export const getTextOverrides = (locale: Locale) => getSetting<TextOverrides>(`texts:${locale}`, {});

export function flatten(messages: Messages, prefix = ""): Record<string, string> {
  return Object.fromEntries(
    Object.entries(messages).flatMap(([key, value]) =>
      typeof value === "string" ? [[prefix + key, value]] : Object.entries(flatten(value, `${prefix}${key}.`)),
    ),
  );
}

function apply(messages: Messages, overrides: TextOverrides, prefix = ""): Messages {
  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => [
      key,
      typeof value === "string" ? (overrides[prefix + key] ?? value) : apply(value, overrides, `${prefix}${key}.`),
    ]),
  );
}

export async function getMessages(locale: Locale): Promise<Messages> {
  return apply(await getDefaultMessages(locale), await getTextOverrides(locale));
}
