import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ItemList } from "@/components/admin/ItemList";
import { PageHeader, primaryButton } from "@/components/admin/ui";
import { photoUrl } from "@/lib/admin/images";
import { getServiceItems } from "@/lib/data/services";
import { getSite } from "@/lib/data/site";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "الخدمات" };

export default async function ServicesPage() {
  await requireAdmin();
  const [items, { photos }] = await Promise.all([getServiceItems(), getSite()]);
  return (
    <>
      <PageHeader title="الخدمات" lead="كل خدمة لها صفحة كاملة في الموقع، وتظهر في القائمة وأسفل الموقع والصفحة الرئيسية.">
        <Link href="/admin/services/new" className={primaryButton}>
          <Plus className="h-4 w-4" />
          إضافة خدمة
        </Link>
      </PageHeader>
      <ItemList
        collection="services"
        rows={items.map(({ slug, published, data }) => ({
          slug,
          published,
          name: data.name.ar,
          detail: data.tagline.ar,
          image: photoUrl(data.image, photos),
          url: `/${slug}`,
        }))}
      />
    </>
  );
}
