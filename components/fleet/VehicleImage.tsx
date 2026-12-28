import Image from "next/image";
import { useSite } from "@/lib/site";
import type { Vehicle } from "@/lib/data/fleet";

interface VehicleImageProps {
  vehicle: Pick<Vehicle, "slug" | "images">;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
}

/**
 * الصورة الكاملة جوه أي صندوق relative. لحد ما الصور الحقيقية توصل
 * بتستخدم الصورة التوضيحية من public/image/cars.
 */
export function VehicleImage({ vehicle: { slug, images }, alt, className = "", ...props }: VehicleImageProps) {
  return (
    <Image src={images[0] ?? `/image/cars/${slug}.webp`} alt={alt} fill className={`object-cover ${className}`} {...props} />
  );
}


/** حركة دخول العربية على الطريق، ماشية لقدام مش لورا */
export function useDriveIn() {
  const { cars } = useSite();
  return (slug: string) =>
    `animate-in duration-700 ease-out fade-in ${
      cars[slug]?.facesRight ? "slide-in-from-left-16" : "slide-in-from-right-16"
    }`;
}

/** العربية من غير خلفية (1280x751): المرفوعة من الداشبورد، أو من public/image/cutout */
export function VehicleCutout({
  slug,
  alt,
  sizes,
  preload,
  onLoad,
  className = "",
}: Omit<VehicleImageProps, "vehicle"> & { slug: string; onLoad?: () => void }) {
  const { cars } = useSite();
  return (
    <Image
      src={cars[slug]?.cutout ?? `/image/cutout/${slug}.webp`}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      onLoad={onLoad}
      className={`object-contain object-bottom ${className}`}
    />
  );
}
