export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface RouteResult {
  km: number;
  /** وقت القيادة من غير زحام. null لو المسار خط مستقيم مش طريق */
  minutes: number | null;
  path: [number, number][];
}

/** اسم المكان بلغة المستخدم. null لو مالوش اسم أو الخدمة مش متاحة بعد محاولتين */
export async function reverseGeocode({ lat, lng }: GeoPoint, locale: string): Promise<string | null> {
  const params = new URLSearchParams({ lat: String(lat), lng: String(lng), locale });
  for (const wait of [0, 1200]) {
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    try {
      const response = await fetch(`/api/geocode/reverse?${params}`);
      if (response.ok) return ((await response.json()) as { address: string | null }).address;
    } catch {
      // نجرب تاني
    }
  }
  return null;
}

export function straightLineKm(a: GeoPoint, b: GeoPoint): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** آخر مسار اتحسب، عشان الانتقال من لوحة البداية لصفحة الحجز مايطلبوش تاني */
let lastRoute: { points: string; route: RouteResult } | null = null;

/** مسار القيادة بين نقطتين، ولو الخدمة مش متاحة أو مفيش طريق يرجّع خط مستقيم */
export async function fetchDrivingRoute(
  a: GeoPoint,
  b: GeoPoint,
  signal?: AbortSignal,
): Promise<RouteResult> {
  const points = `${a.lng},${a.lat};${b.lng},${b.lat}`;
  if (lastRoute?.points === points) return lastRoute.route;
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${points}?overview=full&geometries=geojson`,
      { signal },
    );
    const found = (await res.json()).routes?.[0];
    if (found) {
      const route: RouteResult = {
        km: Math.round(found.distance / 1000),
        minutes: Math.max(1, Math.round(found.duration / 60)),
        path: found.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
      };
      lastRoute = { points, route };
      return route;
    }
  } catch {
    // نكمّل بالخط المستقيم
  }
  return {
    km: Math.round(straightLineKm(a, b)),
    minutes: null,
    path: [
      [a.lat, a.lng],
      [b.lat, b.lng],
    ],
  };
}
