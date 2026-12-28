import Image from "next/image";
import { Scene, SunCar } from "@/components/admin/Scene";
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
      <Scene sky="dusk" className="hidden rounded-none! [--ground:15vh] lg:flex lg:flex-col lg:justify-end">
        <SunCar car={{ src: "/image/cutout/mercedes-maybach.webp", facesRight: false }} sky="dusk" className="mx-auto w-[82%] max-w-3xl translate-y-8" />
        <div className="flex h-(--ground) items-center">
          <span aria-hidden="true" className="road mt-6 w-full" />
        </div>
      </Scene>
    </main>
  );
}
