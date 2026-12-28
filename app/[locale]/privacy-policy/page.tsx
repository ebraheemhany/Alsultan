import { LegalPage, legalMetadata } from "@/components/sections/LegalPage";
import { getLegal } from "@/lib/data/legal";
import type { LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  return legalMetadata(await getLegal("privacy"), "/privacy-policy", (await params).locale);
}

export default async function Page({ params }: LocaleParams) {
  return <LegalPage document={await getLegal("privacy")} locale={(await params).locale} />;
}
