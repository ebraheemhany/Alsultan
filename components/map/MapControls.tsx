import { useTranslations } from "next-intl";
import type { Map as MapLibreMap } from "maplibre-gl";
import { Minus, Plus } from "lucide-react";

export function MapButton({
  label,
  className = "",
  ...props
}: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

/** زراير التكبير، وفوقها زرار إضافي (كل المسار أو مكاني) */
export function MapControls({ map, children }: { map: MapLibreMap | null; children?: React.ReactNode }) {
  const t = useTranslations("Map");
  return (
    <div className="absolute end-4 bottom-16 z-10 flex flex-col gap-3">
      {children}
      <div className="flex flex-col divide-y divide-border overflow-hidden rounded-full shadow-lg shadow-night/25 ring-1 ring-border">
        <MapButton label={t("zoomIn")} onClick={() => map?.zoomIn()}>
          <Plus className="h-5 w-5" />
        </MapButton>
        <MapButton label={t("zoomOut")} onClick={() => map?.zoomOut()}>
          <Minus className="h-5 w-5" />
        </MapButton>
      </div>
    </div>
  );
}

export function MapUnavailable() {
  const t = useTranslations("Map");
  return (
    <p className="absolute inset-0 z-10 flex items-center justify-center p-8 text-center text-muted-foreground">
      {t("unavailable")}
    </p>
  );
}
