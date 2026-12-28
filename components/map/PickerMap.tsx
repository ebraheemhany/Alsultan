"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LocateFixed } from "lucide-react";
import type { GeoPoint } from "@/lib/geo";
import { MapButton, MapControls, MapUnavailable } from "./MapControls";
import { CAIRO, useMap } from "./useMap";

/** الدبوس ثابت في النص والخريطة بتتحرك تحته. onMove من أول الحركة، وonPick لما تقف */
export default function PickerMap({
  initial,
  target,
  onMove,
  onPick,
}: {
  initial: GeoPoint | null;
  /** مكان من البحث، الخريطة بتروح له */
  target: GeoPoint | null;
  onMove: () => void;
  onPick: (point: GeoPoint) => void;
}) {
  const t = useTranslations("Map");
  const { container, map, failed } = useMap({ center: initial ?? CAIRO, zoom: initial ? 16 : 12 });
  const [isMoving, setIsMoving] = useState(false);
  const [locating, setLocating] = useState<"idle" | "busy" | "denied">("idle");

  useEffect(() => {
    if (!map) return;
    // تغيير حجم الخريطة (زي فتح الكيبورد) والتكبير بيبعتوا نفس الأحداث، فالمهم إن النص نفسه اتغير
    let last = map.getCenter();
    let moving = false;
    const move = () => {
      const center = map.getCenter();
      if (moving || center.distanceTo(last) < 0.5) return;
      moving = true;
      setIsMoving(true);
      onMove();
    };
    const end = () => {
      if (!moving) return;
      moving = false;
      setIsMoving(false);
      last = map.getCenter();
      onPick({ lat: last.lat, lng: last.lng });
    };
    map.on("move", move);
    map.on("moveend", end);
    return () => {
      map.off("move", move);
      map.off("moveend", end);
    };
  }, [map, onMove, onPick]);

  useEffect(() => {
    if (map && target) map.flyTo({ center: [target.lng, target.lat], zoom: 16, duration: 1200 });
  }, [map, target]);

  const locate = () => {
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating("idle");
        map?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 16, duration: 1200 });
      },
      () => setLocating("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <>
      <div ref={container} dir="ltr" className="map-view absolute! inset-0" />
      {failed ? (
        <MapUnavailable />
      ) : (
        <>
          {/* سن الدبوس على نص الخريطة بالظبط */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
            <span className="absolute top-1/2 left-1/2 h-1.5 w-3 -translate-1/2 rounded-full bg-night/45" />
            <span
              className={`absolute bottom-1/2 left-1/2 mb-2 -translate-x-1/2 transition-transform duration-200 ${
                isMoving ? "-translate-y-3" : ""
              }`}
            >
              <span className="map-pin">
                <b className="h-3 w-3 rounded-full bg-night" />
              </span>
            </span>
          </div>
          {locating === "denied" && (
            <p role="alert" className="absolute inset-x-4 top-20 z-10 rounded-2xl bg-night px-4 py-3 text-center text-sm text-white shadow-lg">
              {t("locationFailed")}
            </p>
          )}
          <MapControls map={map}>
            <MapButton
              label={t("myLocation")}
              disabled={locating === "busy"}
              onClick={locate}
              className="rounded-full shadow-lg shadow-night/25 ring-1 ring-border"
            >
              <LocateFixed className={`h-5 w-5 ${locating === "busy" ? "animate-pulse" : ""}`} />
            </MapButton>
          </MapControls>
        </>
      )}
    </>
  );
}
