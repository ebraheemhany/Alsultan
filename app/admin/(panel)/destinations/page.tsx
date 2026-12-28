import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ItemList } from "@/components/admin/ItemList";
import { PageHeader, primaryButton } from "@/components/admin/ui";
import { destinationUrl } from "@/lib/admin/images";
import { getDestinationItems } from "@/lib/data/destinations";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "المدن" };

export default async function DestinationsPage() {
  await requireAdmin();
  const items = await getDestinationItems();
  return (
    <>
      <PageHeader title="المدن" lead="قسم «إلى أي مدينة؟» في الصفحة الرئيسية. من 5 إلى 8 مدن هو العدد الأنسب للشكل.">
        <Link href="/admin/destinations/new" className={primaryButton}>
          <Plus className="h-4 w-4" />
          إضافة مدينة
        </Link>
      </PageHeader>
      <ItemList
        collection="destinations"
        rows={items.map(({ slug, published, data }) => ({
          slug,
          published,
          name: data.name.ar,
          detail: data.tagline.ar,
          image: destinationUrl(data.image),
        }))}
      />
    </>
  );
}
