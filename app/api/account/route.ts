import { NextResponse } from "next/server";
import { customerPhone } from "@/lib/admin/customer";
import { currentCustomer } from "@/lib/auth/customer";

/** بيانات العميل الداخل بحسابه، عشان تتكتب لوحدها في نموذج الحجز. null لو مش داخل */
export async function GET() {
  const account = await currentCustomer();
  return NextResponse.json(
    account && { name: account.name, phone: customerPhone(account.phone), extraPhone: account.extraPhone },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
