import { getTranslations, setRequestLocale } from "next-intl/server";
import { CompleteForm } from "@/components/booking/CompleteForm";
import { getMessageLabels } from "@/lib/booking/messageLabels";
import { getFleet } from "@/lib/data/fleet";
import { buildMetadata, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Booking" });
  return {
    ...(await buildMetadata({
      locale,
      path: "/booking/complete",
      title: t("completeTitle"),
      description: t("completeLead"),
    })),
    robots: { index: false },
  };
}

export default async function CompleteBookingPage({ params }: LocaleParams) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CompleteForm vehicles={await getFleet()} messageLabels={await getMessageLabels(locale)} />;
}
