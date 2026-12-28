import { NextResponse } from "next/server";
import type { Rates } from "@/lib/currency";

/** أسعار الصرف مقابل الجنيه، بتتحدث مرة في اليوم عند المصدر */
export async function GET() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/EGP", {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const { USD, SAR, EUR } = ((await response.json()) as { rates: Rates }).rates;
    if (![USD, SAR, EUR].every((rate) => Number.isFinite(rate) && rate > 0)) throw new Error("Missing rates");
    const rates: Rates = { EGP: 1, USD, SAR, EUR };
    return NextResponse.json({ rates });
  } catch (error) {
    console.error("Exchange rates failed:", error);
    return NextResponse.json({ error: "Rates unavailable" }, { status: 502 });
  }
}
