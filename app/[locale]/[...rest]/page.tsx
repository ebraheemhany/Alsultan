import { notFound } from "next/navigation";

/** أي لينك مش موجود بيفتح not-found.tsx بلغة الرابط */
export default function CatchAllPage() {
  notFound();
}
