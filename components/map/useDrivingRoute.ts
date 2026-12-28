import { useEffect, useState } from "react";
import { hasCoordinates, type Place } from "@/lib/booking/types";
import { fetchDrivingRoute, type RouteResult } from "@/lib/geo";

/** المسافة ووقت القيادة والمسار، أول ما المكانين يبقى ليهم مكان على الخريطة */
export function useDrivingRoute(from: Place | null, to: Place | null): RouteResult | null {
  const [route, setRoute] = useState<RouteResult | null>(null);
  useEffect(() => {
    if (!hasCoordinates(from) || !hasCoordinates(to)) return;
    const controller = new AbortController();
    fetchDrivingRoute(from, to, controller.signal).then((result) => {
      if (!controller.signal.aborted) setRoute(result);
    });
    return () => {
      controller.abort();
      setRoute(null);
    };
  }, [from, to]);
  return route;
}
