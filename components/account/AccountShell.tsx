"use client";

import { BookingHeader } from "@/components/booking/BookingHeader";

/** رأس صفحات الحساب بنفس طريق وعربية صفحة إتمام الحجز */
export function AccountShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <BookingHeader vehicle={null} heading={{ title, lead }} />
      <div className="container-page min-h-[30rem] py-8 md:py-12">{children}</div>
    </>
  );
}
