import { ServicePage, serviceMetadata } from "@/components/sections/ServicePage";
import { getServices } from "@/lib/data/services";
import type { LocaleParams } from "@/lib/seo";

type Props = LocaleParams<{ service: string }>;

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ service: slug }));
}

export async function generateMetadata({ params }: Props) {
  const { service, locale } = await params;
  return serviceMetadata(service, locale);
}

/** كل الخدمات، والجديدة اللي بتتضاف من الداشبورد بتفتح من غير نشر */
export default async function Page({ params }: Props) {
  const { service, locale } = await params;
  return <ServicePage slug={service} locale={locale} />;
}
