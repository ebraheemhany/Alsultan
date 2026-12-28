import { useLocale, useTranslations } from "next-intl";
import { useVehicleSpecs } from "@/components/fleet/VehicleCard";
import { useDriveIn, VehicleCutout } from "@/components/fleet/VehicleImage";
import type { Vehicle } from "@/lib/data/fleet";
import { asLocale } from "@/lib/seo";

/** العربية المختارة على الطريق، ولو لسه مااختارش أو فيه heading بيظهر عنوان الصفحة */
export function BookingHeader({
  vehicle,
  heading,
}: {
  vehicle: Vehicle | null;
  heading?: { title: string; lead: string };
}) {
  const t = useTranslations("Booking");
  const locale = asLocale(useLocale());
  const driveIn = useDriveIn();
  const slug = vehicle?.slug ?? "mercedes-maybach";
  return (
    <section className="relative overflow-clip bg-linear-to-b from-night to-[#14606d] text-white">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12 bg-night md:h-16">
        <div className="mt-5 border-t-2 border-dashed border-gold/60 md:mt-7" />
      </div>
      <div className="container-page relative grid grid-cols-1 items-end gap-x-8 gap-y-10 pt-8 md:grid-cols-[1fr_24rem] md:pt-10 lg:grid-cols-[1fr_28rem]">
        <div className="relative z-10 md:self-center md:pb-16">
          {!heading && <p className="text-white/80">{t(vehicle ? "selectedCar" : "eyebrow")}</p>}
          <h1 className="mt-1 text-4xl leading-tight md:text-5xl lg:text-6xl rtl:leading-[1.35]">
            <bdi>{heading?.title ?? vehicle?.name[locale] ?? t("title")}</bdi>
          </h1>
          {vehicle && !heading ? (
            <Specs vehicle={vehicle} />
          ) : (
            <p className="mt-3 max-w-xl leading-relaxed text-white/85 md:text-lg">{heading?.lead ?? t("lead")}</p>
          )}
        </div>
        <div aria-hidden="true" className="relative mx-auto w-full max-w-88 md:max-w-none">
          <div className="absolute bottom-[16%] left-1/2 aspect-square w-[56%] -translate-x-1/2 rounded-full bg-linear-to-b from-[#f0cf8c] to-gold" />
          <div key={slug} className={`relative mb-2 aspect-[1280/751] md:mb-3 ${driveIn(slug)}`}>
            <VehicleCutout slug={slug} alt="" sizes="448px" preload />
          </div>
        </div>
      </div>
    </section>
  );
}

function Specs({ vehicle }: { vehicle: Vehicle }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-white/85">
      {useVehicleSpecs(vehicle).map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-gold" />
          {label}
        </li>
      ))}
    </ul>
  );
}
