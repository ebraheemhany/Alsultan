import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationEditor } from "@/components/admin/DestinationEditor";
import { PageHeader } from "@/components/admin/ui";
import { defaultDestinations } from "@/content/destinations";
import { requireAdmin } from "@/lib/auth/session";
import { getDestinationItems } from "@/lib/data/destinations";

export const metadata: Metadata = { title: "تعديل مدينة" };
const back = { href: "/admin/destinations", label: "كل المدن" };

/** /admin/destinations/new للإضافة */
export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  if (slug === "new") {
    return (
      <>
        <PageHeader title="إضافة مدينة" back={back} />
        <DestinationEditor />
      </>
    );
  }
  const item = (await getDestinationItems()).find((destination) => destination.slug === slug);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.data.name.ar} back={back} />
      <DestinationEditor
        destination={item.data}
        published={item.published}
        originalImage={defaultDestinations.find((destination) => destination.slug === slug)?.image}
      />
    </>
  );
}
