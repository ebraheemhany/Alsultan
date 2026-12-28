import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceEditor } from "@/components/admin/ServiceEditor";
import { PageHeader } from "@/components/admin/ui";
import { defaultServices } from "@/content/services";
import { requireAdmin } from "@/lib/auth/session";
import { getVehicleItems } from "@/lib/data/fleet";
import { getServiceItems } from "@/lib/data/services";
import { getSite } from "@/lib/data/site";

export const metadata: Metadata = { title: "تعديل خدمة" };
const back = { href: "/admin/services", label: "كل الخدمات" };

/** /admin/services/new للإضافة */
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const vehicles = (await getVehicleItems()).map(({ slug, data }) => ({ slug, name: data.name.ar }));
  const { photos } = await getSite();
  if (slug === "new") {
    return (
      <>
        <PageHeader title="إضافة خدمة" back={back} />
        <ServiceEditor vehicles={vehicles} photos={photos} />
      </>
    );
  }
  const item = (await getServiceItems()).find((service) => service.slug === slug);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.data.name.ar} back={back} />
      <ServiceEditor
        service={item.data}
        published={item.published}
        vehicles={vehicles}
        photos={photos}
        original={defaultServices.find((service) => service.slug === slug)}
      />
    </>
  );
}
