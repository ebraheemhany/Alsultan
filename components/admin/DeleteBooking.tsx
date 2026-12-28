"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { removeBooking } from "@/app/admin/actions";
import { ConfirmButton } from "./ConfirmButton";
import { quietButton } from "./ui";

export function DeleteBooking({ reference }: { reference: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      title="حذف الحجز؟"
      description={`سيُحذف الحجز ${reference} وسجله نهائيًا. للحجز الذي لم يتم، الأفضل تغيير حالته إلى «ملغي».`}
      confirmLabel="حذف نهائي"
      action={() => removeBooking(reference)}
      onDone={() => router.replace("/admin/bookings")}
      className={`${quietButton} text-destructive`}
    >
      <Trash2 className="h-4 w-4" />
      حذف
    </ConfirmButton>
  );
}
