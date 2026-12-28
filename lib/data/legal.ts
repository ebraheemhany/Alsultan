import "server-only";
import { privacy, terms, type LegalDocument } from "@/content/legal";
import { fillLocales, getSetting } from "./items";

export const legalDefaults = { terms, privacy };
export type LegalKey = keyof typeof legalDefaults;

/** زي ما هو متسجل، والترجمات الناقصة فاضية */
export const getLegalSource = (key: LegalKey) => getSetting<LegalDocument>(`legal:${key}`, legalDefaults[key]);
export const getLegal = async (key: LegalKey) => fillLocales(await getLegalSource(key));
