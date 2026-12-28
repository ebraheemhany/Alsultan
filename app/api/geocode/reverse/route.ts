import { NextRequest, NextResponse } from "next/server";
import { nominatim, shortAddress } from "@/lib/nominatim";

/** عنوان نقطة على الخريطة */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const lat = Number(params.get("lat") || NaN);
  const lng = Number(params.get("lng") || NaN);
  if (!(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) {
    return NextResponse.json({ error: "Invalid point" }, { status: 400 });
  }
  try {
    const { display_name } = await nominatim<{ display_name?: string }>("reverse", params.get("locale"), {
      // حوالي متر، عشان نفس المكان يتجاب من المحفوظ
      lat: lat.toFixed(5),
      lon: lng.toFixed(5),
    });
    return NextResponse.json({ address: display_name ? shortAddress(display_name, params.get("locale")) : null });
  } catch (error) {
    console.error("Reverse geocode failed:", error);
    return NextResponse.json({ error: "Address unavailable" }, { status: 502 });
  }
}
