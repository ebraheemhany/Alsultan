import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthTabs } from "@/components/admin/AuthTabs";
import { SEAL, Shield } from "@/components/layout/Brand";
import { getSite } from "@/lib/data/site";

/** باب لوحة التحكم: هيدر الموقع وصورته، واللوحة بنفس شكل لوحة الحجز. غامقة في المظهرين */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { photos } = await getSite();
  return (
    <div className="auth dark relative isolate flex min-h-svh flex-col overflow-clip bg-night text-white">
      <div aria-hidden="true" className="auth-photo -z-10">
        <Image
          src={photos.limousine ?? "/image/photo/limousine.webp"}
          alt=""
          fill
          preload
          sizes="(max-width: 1023px) 100vw, 80vw"
          className="object-cover object-[72%_50%]"
        />
      </div>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-9 -z-10 border-t-2 border-dashed border-gold/50 max-lg:hidden" />

      <header className="relative z-10 bg-night">
        <Shield shieldClass="max-sm:h-auto max-sm:w-72" />
        <div className="auth-container relative grid grid-cols-[1fr_auto_1fr] grid-rows-[4rem] items-center sm:grid-rows-[5rem]">
          <span className="font-heading text-lg font-semibold max-md:invisible">لوحة التحكم</span>
          <div className="flex h-full items-center gap-2.5 sm:gap-3">
            <span aria-hidden="true" className="w-20 text-end font-heading text-xl font-semibold sm:w-32 sm:text-3xl">
              السلطان
            </span>
            <Image
              src={SEAL}
              alt="السلطان ليموزين"
              width={104}
              height={104}
              loading="eager"
              className="mt-2 h-20 w-20 self-start sm:h-26 sm:w-26"
            />
            <span
              aria-hidden="true"
              dir="ltr"
              className="w-20 text-end font-display text-base font-semibold whitespace-nowrap sm:w-32 sm:text-[1.7rem]"
            >
              Al Sultan
            </span>
          </div>
          <Link
            href="/"
            aria-label="العودة إلى الموقع"
            className="-me-2 flex h-11 items-center gap-2 justify-self-end rounded-lg px-2 text-sm font-medium transition-colors hover:text-gold"
          >
            <span className="max-md:hidden">العودة إلى الموقع</span>
            <ArrowLeft className="h-5 w-5 md:h-4 md:w-4" />
          </Link>
        </div>
      </header>

      <main className="auth-container auth-main flex flex-1 items-start justify-center lg:items-center lg:justify-start">
        <div className="auth-panel animate-in rounded-[1.75rem] bg-linear-to-b from-[#14606d] to-night to-45% p-4 shadow-2xl shadow-black/50 ring-1 ring-white/12 duration-700 fade-in slide-in-from-bottom-6 sm:rounded-[2rem] sm:p-6">
          <AuthTabs />
          {children}
        </div>
      </main>
    </div>
  );
}
