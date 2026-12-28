import { NextRequest, NextResponse } from "next/server";
import { nominatim, shortAddress } from "@/lib/nominatim";

interface NominatimPlace {
  display_name: string;
  lat: string;
  lon: string;
}

/** البحث عن مكان في مصر بالاسم */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const query = params.get("q")?.trim().slice(0, 200);
  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }
  try {
    const places = await nominatim<NominatimPlace[]>("search", params.get("locale"), {
      q: query,
      limit: "5",
      countrycodes: "eg",
      // القاهرة الكبرى الأول لو الاسم متكرر، من غير ما نمنع باقي المحافظات
      viewbox: "30.8,30.35,31.9,29.7",
    });
    const results = places.map(({ display_name, lat, lon }) => ({
      address: shortAddress(display_name, params.get("locale")),
      lat: parseFloat(lat),
      lng: parseFloat(lon),
    }));
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Geocode failed:", error);
    return NextResponse.json({ error: "Search unavailable" }, { status: 502 });
  }
}
