import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking/BookingForm";
import { getMessageLabels } from "@/lib/booking/messageLabels";
import { isTripType } from "@/lib/booking/types";
import { getDestinations } from "@/lib/data/destinations";
import { getFleet } from "@/lib/data/fleet";
import { asLocale, buildMetadata, type LocaleParams } from "@/lib/seo";

type Props = LocaleParams & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Booking" });
  return buildMetadata({
    locale,
    path: "/booking",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

/** ?type=wedding و ?car=mercedes-e200 و ?to=alexandria بيملوا الفورم من صفحات الخدمات والعربيات */
export default async function BookingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { type, car, to } = await searchParams;
  const vehicles = await getFleet();
  const destination = (await getDestinations()).find(({ slug }) => slug === to);

  return (
    <BookingForm
      vehicles={vehicles}
      messageLabels={await getMessageLabels(locale)}
      initialTripType={isTripType(type) ? type : undefined}
      initialVehicle={vehicles.find(({ slug }) => slug === car)?.slug}
      destination={
        destination && { address: destination.name[asLocale(locale)], lat: destination.lat, lng: destination.lng }
      }
    />
  );
}
