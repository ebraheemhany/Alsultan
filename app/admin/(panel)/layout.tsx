import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { Shell } from "@/components/admin/Shell";
import { requireAdmin } from "@/lib/auth/session";
import { countBookings } from "@/lib/booking/store";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { name } = await requireAdmin();
  return (
    <Shell name={name} newBookings={(await countBookings()).new}>
      {children}
      <AutoRefresh />
    </Shell>
  );
}
