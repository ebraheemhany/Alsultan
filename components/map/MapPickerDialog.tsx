"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { PickerHeader, pickerRowClass } from "@/components/booking/picker";
import { PlaceSearchForm } from "@/components/booking/PlaceSearchForm";
import { usePlaceSearch } from "@/components/booking/usePlaceSearch";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { MapPoint } from "@/lib/booking/types";
import { reverseGeocode, straightLineKm, type GeoPoint } from "@/lib/geo";

const PickerMap = dynamic(() => import("./PickerMap"), { ssr: false });

interface MapPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialLocation: MapPoint | null;
  onConfirm: (loc: MapPoint) => void;
}

export function MapPickerDialog({
  open,
  onOpenChange,
  initialLocation,
  onConfirm,
}: MapPickerDialogProps) {
  const t = useTranslations("SearchBar");
  const locale = useLocale();
  const [center, setCenter] = useState<GeoPoint | null>(initialLocation);
  const [address, setAddress] = useState(initialLocation?.address ?? "");
  const [loadingAddress, setLoadingAddress] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestRef = useRef(0);
  const places = usePlaceSearch(t("noPlacesOnMap"));
  const { clearResults } = places;
  const [target, setTarget] = useState<MapPoint | null>(null);
  const targetRef = useRef<MapPoint | null>(null);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  // من أول ما الخريطة تتحرك، عشان مايتأكدش عنوان قديم مع مكان جديد
  const handleMove = useCallback(() => {
    clearResults();
    setLoadingAddress(true);
    requestRef.current++;
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, [clearResults]);

  const handlePick = useCallback(
    (point: GeoPoint) => {
      const found = targetRef.current;
      // الخريطة وصلت لنتيجة البحث (بفرق متر أو اتنين): اسم المكان نفسه أوضح من عنوان الشارع
      if (found && straightLineKm(found, point) < 0.005) {
        setCenter({ lat: found.lat, lng: found.lng });
        setAddress(found.address);
        setLoadingAddress(false);
        return;
      }
      setCenter(point);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        const request = ++requestRef.current;
        const result = await reverseGeocode(point, locale);
        // لو الخريطة اتحركت تاني، النتيجة القديمة تتجاهل
        if (request !== requestRef.current) return;
        setAddress(result ?? t("pinnedPlace"));
        setLoadingAddress(false);
      }, 400);
    },
    [locale, t],
  );

  const goTo = (place: MapPoint) => {
    targetRef.current = place;
    setTarget(place);
    // لو الخريطة واقفة على نفس المكان أصلًا فمش هتتحرك
    setCenter({ lat: place.lat, lng: place.lng });
    setAddress(place.address);
    clearResults();
  };

  const handleConfirm = () => {
    if (center) onConfirm({ ...center, address });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[min(680px,calc(100dvh-2rem))] max-w-[min(48rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden border-border bg-card p-0 text-foreground"
      >
        <PickerHeader
          title={<DialogTitle className="text-sm font-bold">{t("chooseFromMap")}</DialogTitle>}
          onClose={() => onOpenChange(false)}
        />
        <div className="relative isolate flex-1 bg-secondary">
          <PickerMap initial={initialLocation} target={target} onMove={handleMove} onPick={handlePick} />
          <div className="absolute inset-x-3 top-3 z-20 overflow-hidden rounded-2xl border border-border bg-card shadow-lg shadow-night/20 sm:inset-x-4 sm:top-4">
            <PlaceSearchForm places={places} className="rounded-2xl" />
            {(places.message || places.results.length > 0) && (
              <div className="max-h-64 divide-y divide-border overflow-y-auto border-t border-border">
                {places.message && (
                  <p role="status" className="px-4 py-3 text-sm text-destructive">
                    {places.message}
                  </p>
                )}
                {places.results.map((place) => (
                  <button
                    key={`${place.lat},${place.lng}`}
                    type="button"
                    className={pickerRowClass}
                    onClick={() => goTo(place)}
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-brand" />
                    <span className="line-clamp-2">{place.address}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15">
              <MapPin className="h-4 w-4 text-brand" />
            </div>
            <p className="line-clamp-2 text-sm text-foreground/85">
              {loadingAddress
                ? t("locating")
                : address || t("destinationPlaceholder")}
            </p>
          </div>
          <Button
            onClick={handleConfirm}
            disabled={loadingAddress || !address || !center}
            className="shrink-0 bg-primary font-bold text-primary-foreground hover:bg-primary/90"
          >
            {t("confirmLocation")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
