import { FarSkyline, NearSkyline } from "@/components/sections/Skyline";
import type { Car } from "@/lib/admin/cars";
import type { Sky } from "@/lib/admin/time";

/** زرار أيقونة فوق المشهد */
export const glassButton =
  "flex h-12 w-12 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-sm transition-colors hover:bg-white/20";

/** مشهد القاهرة ورا رأس الصفحة: السما حسب الوقت، والمدينة، والطريق */
export function Scene({ sky, className = "", children }: { sky: Sky; className?: string; children: React.ReactNode }) {
  return (
    <section className={`relative isolate overflow-hidden rounded-3xl text-white ${className}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className={`scene-sky overflow-hidden scene-${sky}`}>
          {sky !== "day" && <div className="journey-stars absolute inset-x-0 top-0 h-3/5 opacity-60" />}
          <div className="scene-skyline opacity-70">
            <FarSkyline />
          </div>
          <div className="scene-skyline opacity-90">
            <NearSkyline />
          </div>
        </div>
        <div className="scene-ground" />
      </div>
      {children}
    </section>
  );
}

/** العربية ماشية ناحية الشمال، في اتجاه القراية */
export function CarImage({ car, className = "" }: { car: Car; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={car.src}
      alt=""
      width={1280}
      height={751}
      className={`h-auto w-full ${car.facesRight ? "-scale-x-100" : ""} ${className}`}
    />
  );
}

/** العربية والشمس وراها */
export function SunCar({ car, sky, className = "" }: { car: Car; sky: Sky; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <div className="absolute bottom-[12%] left-1/2 aspect-square w-[58%] -translate-x-1/2">
        <div
          className={`scene-sun h-full w-full rounded-full bg-linear-to-b ${
            sky === "night"
              ? "from-[#fff6df] to-[#e8cf9a] shadow-[0_0_90px_10px_#f3cf8740]"
              : "from-[#ffe2a6] to-gold shadow-[0_0_90px_20px_#f0b86855]"
          }`}
        />
      </div>
      <div className="scene-car relative">
        <CarImage car={car} />
      </div>
    </div>
  );
}
