import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VehicleEditor } from "@/components/admin/VehicleEditor";
import { PageHeader } from "@/components/admin/ui";
import { defaultVehicles } from "@/content/fleet";
import { requireAdmin } from "@/lib/auth/session";
import { getVehicleItems } from "@/lib/data/fleet";

export const metadata: Metadata = { title: "تعديل سيارة" };
const back = { href: "/admin/vehicles", label: "كل السيارات" };

/** /admin/vehicles/new للإضافة */
export default async function VehiclePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  if (slug === "new") {
    return (
      <>
        <PageHeader title="إضافة سيارة" back={back} />
        <VehicleEditor />
      </>
    );
  }
  const item = (await getVehicleItems()).find((vehicle) => vehicle.slug === slug);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.data.name.ar} back={back} />
      <VehicleEditor
        vehicle={item.data}
        published={item.published}
        hasOriginal={defaultVehicles.some((vehicle) => vehicle.slug === slug)}
      />
    </>
  );
}
