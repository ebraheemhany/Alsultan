import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ItemList } from "@/components/admin/ItemList";
import { PageHeader, primaryButton } from "@/components/admin/ui";
import { defaultVehicles } from "@/content/fleet";
import { cutoutUrl } from "@/lib/admin/images";
import { groupLabels } from "@/lib/admin/labels";
import { getVehicleItems } from "@/lib/data/fleet";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "السيارات" };

export default async function VehiclesPage() {
  await requireAdmin();
  const items = await getVehicleItems();
  const originals = new Set(defaultVehicles.map(({ slug }) => slug));
  return (
    <>
      <PageHeader title="السيارات" lead="الترتيب هنا هو ترتيب الظهور في صفحة الأسطول، وأول 4 من كل فئة تظهر في الصفحة الرئيسية.">
        <Link href="/admin/vehicles/new" className={primaryButton}>
          <Plus className="h-4 w-4" />
          إضافة سيارة
        </Link>
      </PageHeader>
      <ItemList
        collection="vehicles"
        look="showroom"
        rows={items.map(({ slug, published, data }) => ({
          slug,
          published,
          name: data.name.ar,
          detail: data.category.ar,
          group: groupLabels[data.group],
          value: data.priceFrom ? `من ${data.priceFrom.toLocaleString("en-US")} جنيه` : "من غير سعر",
          image: cutoutUrl(data, originals.has(slug)),
          url: `/fleet/${slug}`,
        }))}
      />
    </>
  );
}
