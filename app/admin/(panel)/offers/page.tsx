import type { Metadata } from "next";
import { OfferForm, OfferList } from "@/components/admin/Offers";
import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { listOffers } from "@/lib/account/store";
import { requireAdmin } from "@/lib/auth/session";
import { cairoDay } from "@/lib/booking/store";

export const metadata: Metadata = { title: "العروض" };

export default async function OffersPage() {
  await requireAdmin();
  const offers = await listOffers();
  const today = cairoDay();
  return (
    <>
      <PageHeader title="العروض" lead="تظهر للعميل في صفحة حسابه على الموقع. لعرض خاص بعميل واحد، افتح ملفه من «العملاء»." />
      <div className="space-y-5">
        <Panel title="عرض جديد لكل العملاء">
          <OfferForm customer="" today={today} />
        </Panel>
        {offers.length > 0 ? (
          <Panel title="كل العروض">
            <OfferList offers={offers} today={today} showCustomer />
          </Panel>
        ) : (
          <EmptyState>لا توجد عروض بعد.</EmptyState>
        )}
      </div>
    </>
  );
}
