import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoPoint } from "@/lib/geo";
import { mapStyle } from "./mapStyle";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

export const CAIRO: GeoPoint = { lat: 30.0444, lng: 31.2357 };

interface MapStart {
  center: GeoPoint;
  zoom: number;
  /** خريطة وسط الصفحة: التمرير العادي بيحرك الصفحة مش الخريطة */
  inPage?: boolean;
}

/** بيفتح خريطة جوه container، وبيغير ألوانها مع الوضع الداكن. start بيتقرا مرة واحدة */
export function useMap(start: MapStart) {
  const t = useTranslations("Map");
  const locale = useLocale();
  const isDark = useTheme().resolvedTheme === "dark";
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  // المتصفحات اللي من غير WebGL
  const [failed, setFailed] = useState(false);
  const options = useRef({ start, isDark, locale, t });

  useEffect(() => {
    const { start, isDark, locale, t } = options.current;
    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container: container.current!,
        style: mapStyle(isDark, locale),
        center: [start.center.lng, start.center.lat],
        zoom: start.zoom,
        maxZoom: 18,
        cooperativeGestures: start.inPage,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
        locale: {
          "Map.Title": t("title"),
          "AttributionControl.ToggleAttribution": t("attribution"),
          "CooperativeGesturesHandler.WindowsHelpText": t("ctrlZoom"),
          "CooperativeGesturesHandler.MacHelpText": t("cmdZoom"),
          "CooperativeGesturesHandler.MobileHelpText": t("twoFingers"),
        },
      });
    } catch (error) {
      console.error("Map failed to start:", error);
      queueMicrotask(() => setFailed(true));
      return;
    }
    instance.touchZoomRotate.disableRotation();
    instance.keyboard.disableRotation();
    instance.once("style.load", () => setMap(instance));
    // مصادر الخريطة بتظهر في الأول، وبعدها بتتقفل في زرار ⓘ
    const collapse = setTimeout(
      () =>
        instance
          .getContainer()
          .querySelector(".maplibregl-ctrl-attrib")
          ?.classList.remove("maplibregl-compact-show"),
      6000,
    );
    return () => {
      clearTimeout(collapse);
      setMap(null);
      instance.remove();
    };
  }, []);

  useEffect(() => {
    map?.setStyle(mapStyle(isDark, locale), {
      // المسار المرسوم بيفضل مكانه لما الألوان تتغير
      transformStyle: (previous, next) =>
        previous ? { ...next, sources: { ...next.sources, route: previous.sources.route } } : next,
    });
  }, [map, isDark, locale]);

  return { container, map, failed };
}
