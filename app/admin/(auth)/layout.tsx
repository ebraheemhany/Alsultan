import Image from "next/image";
import { SEAL } from "@/components/layout/Brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <Image src={SEAL} alt="السلطان ليموزين" width={88} height={88} loading="eager" className="mb-6" />
          {children}
        </div>
      </div>
      <div aria-hidden="true" className="relative hidden overflow-hidden bg-linear-to-b from-night to-[#14606d] lg:block">
        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#061b21]">
          <div className="mt-[8%] border-t-2 border-dashed border-gold/60" />
        </div>
        <span className="absolute bottom-[22%] left-1/2 aspect-square w-[62%] -translate-x-1/2 translate-y-[22%] rounded-full bg-linear-to-b from-[#ffe2a6] to-gold" />
        <Image
          src="/image/cutout/mercedes-maybach.webp"
          alt=""
          width={1280}
          height={751}
          loading="eager"
          className="absolute bottom-[7%] left-1/2 h-auto w-[86%] max-w-3xl -translate-x-1/2"
        />
      </div>
    </main>
  );
}
