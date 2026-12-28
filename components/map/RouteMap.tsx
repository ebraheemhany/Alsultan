"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { LngLatBounds, Marker, type GeoJSONSource, type Map as MapLibreMap } from "maplibre-gl";
import { Maximize } from "lucide-react";
import type { MapPoint } from "@/lib/booking/types";
import type { RouteResult } from "@/lib/geo";
import { MapButton, MapControls, MapUnavailable } from "./MapControls";
import { useDrivingRoute } from "./useDrivingRoute";
import { CAIRO, useMap } from "./useMap";

const DRAW_MS = 900;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setLine(map: MapLibreMap, coordinates: [number, number][]) {
  map.getSource<GeoJSONSource>("route")?.setData({
    type: "FeatureCollection",
    features:
      coordinates.length < 2
        ? []
        : [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } }],
  });
}

function usePin(map: MapLibreMap | null, letter: "A" | "B", point: MapPoint | null) {
  const lat = point?.lat;
  const lng = point?.lng;
  useEffect(() => {
    if (!map || lat === undefined || lng === undefined) return;
    const element = document.createElement("div");
    element.innerHTML = `<span class="map-pin map-pin-${letter.toLowerCase()}"><b>${letter}</b></span>`;
    const marker = new Marker({ element, anchor: "bottom", offset: [0, -8] }).setLngLat([lng, lat]).addTo(map);
    return () => void marker.remove();
  }, [map, letter, lat, lng]);
}

/** المسار بين A و B. بيتحمّل بـ dynamic و ssr: false لأن الخريطة محتاجة window */
export default function RouteMap({
  from,
  to,
  onRoute,
}: {
  from: MapPoint | null;
  to: MapPoint | null;
  onRoute: (route: RouteResult | null) => void;
}) {
  const t = useTranslations("Map");
  const { container, map, failed } = useMap({ center: from ?? to ?? CAIRO, zoom: from || to ? 12 : 10, inPage: true });
  const route = useDrivingRoute(from, to);
  // العميل حرك الخريطة بنفسه، فمانرجعهاش لوحدها لو حجمها اتغير
  const moved = useRef(false);

  useEffect(() => onRoute(route), [route, onRoute]);

  usePin(map, "A", from);
  usePin(map, "B", to);

  const fit = useCallback(
    (animate = true) => {
      if (!map) return;
      moved.current = false;
      const duration = animate ? DRAW_MS : 0;
      const points = [from, to].filter((point) => point !== null);
      if (points.length < 2) {
        const { lng, lat } = points[0] ?? CAIRO;
        map.easeTo({ center: [lng, lat], zoom: points.length ? 13 : 10, duration });
        return;
      }
      const bounds = new LngLatBounds();
      for (const { lng, lat } of points) bounds.extend([lng, lat]);
      for (const [lat, lng] of route?.path ?? []) bounds.extend([lng, lat]);
      // فوق: مكان المسافة والدبوس. تحت: حقوق الخريطة. والجنب اللي فيه الزراير أوسع
      const isRtl = document.documentElement.dir === "rtl";
      const padding = { top: 148, bottom: 56, left: isRtl ? 96 : 44, right: isRtl ? 44 : 96 };
      map.fitBounds(bounds, { padding, maxZoom: 15, duration });
    },
    [map, from, to, route],
  );

  useEffect(() => fit(), [fit]);

  useEffect(() => {
    if (!map) return;
    const onResize = () => {
      if (!moved.current) fit(false);
    };
    const onMove = (event: { originalEvent?: unknown }) => {
      if (event.originalEvent) moved.current = true;
    };
    map.on("resize", onResize);
    map.on("movestart", onMove);
    return () => {
      map.off("resize", onResize);
      map.off("movestart", onMove);
    };
  }, [map, fit]);

  // المسار بيترسم من A لحد B
  useEffect(() => {
    if (!map || !route) return;
    const line = route.path.map(([lat, lng]): [number, number] => [lng, lat]);
    const start = performance.now();
    const duration = reducedMotion() ? 0 : DRAW_MS;
    let frame = 0;
    const draw = (now: number) => {
      const progress = duration ? Math.min(1, Math.max(0, now - start) / duration) : 1;
      setLine(map, line.slice(0, Math.max(2, Math.ceil(line.length * progress))));
      if (progress < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      setLine(map, []);
    };
  }, [map, route]);

  return (
    <>
      <div ref={container} dir="ltr" className="map-view h-full w-full" />
      {failed ? (
        <MapUnavailable />
      ) : (
        <MapControls map={map}>
          {(from || to) && (
            <MapButton
              label={t("recenter")}
              onClick={() => fit()}
              className="rounded-full shadow-lg shadow-night/25 ring-1 ring-border"
            >
              <Maximize className="h-5 w-5" />
            </MapButton>
          )}
        </MapControls>
      )}
    </>
  );
}
