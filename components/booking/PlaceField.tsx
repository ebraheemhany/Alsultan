"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Compass, Map as MapIcon, MapPin, Plane } from "lucide-react";
import { MapPickerDialog } from "@/components/map/MapPickerDialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { hasCoordinates, type Place } from "@/lib/booking/types";
import { airportPoints } from "@/lib/data/airports";
import { reverseGeocode } from "@/lib/geo";
import { asLocale } from "@/lib/seo";
import { controlClassFor, Field, type FieldVariant } from "./Field";
import { cellAnchor, PickerHeader, pickerClass, pickerRowActiveClass, pickerRowClass } from "./picker";
import { PlaceSearchForm } from "./PlaceSearchForm";
import { usePlaceSearch } from "./usePlaceSearch";

interface PlaceFieldProps {
  id: string;
  label: string;
  value: Place | null;
  onChange: (value: Place) => void;
  /** النقطة دي مطار، فبيظهر قائمة المطارات بدل البحث */
  airport?: boolean;
  error?: string;
  /** حرف النقطة على المسار، في لوحة بداية الحجز */
  marker?: "A" | "B";
  variant: Extract<FieldVariant, "glass" | "point">;
}

export function PlaceField({ id, label, value, onChange, airport = false, error, marker, variant }: PlaceFieldProps) {
  const t = useTranslations("SearchBar");
  const locale = asLocale(useLocale());
  const [open, setOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const places = usePlaceSearch(t("noPlaces"));
  const { typed, results } = places;
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);
  const message = locateError ?? places.message;
  const icon = marker && (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold xl:h-10 xl:w-10 xl:text-base ${
        marker === "A" ? "bg-gold text-night" : "border-2 border-gold bg-night text-gold"
      }`}
    >
      {marker}
    </span>
  );

  const select = (place: Place) => {
    onChange(place);
    places.setQuery("");
    places.clearResults();
    setLocateError(null);
    setOpen(false);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setLocateError(t("locationNotSupported"));
      return;
    }
    setLocating(true);
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const point = { lat: coords.latitude, lng: coords.longitude };
        const address = (await reverseGeocode(point, locale)) ?? t("pinnedPlace");
        setLocating(false);
        select({ address, ...point });
      },
      () => {
        setLocating(false);
        setLocateError(t("locationDenied"));
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <Field id={id} label={label} error={error} icon={icon} variant={variant}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          aria-labelledby={`${id}-label ${id}`}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={Boolean(error)}
          className={controlClassFor(variant)}
        >
          <span className={variant === "glass" ? `line-clamp-2 flex-1 ${value ? "" : "text-white/75"}` : "truncate"}>
            {value?.address ?? t(airport ? "chooseAirport" : "choosePlace")}
          </span>
          {variant === "glass" && <ChevronDown className="absolute end-4 top-1/2 -mt-2.5 h-5 w-5 text-gold max-lg:hidden xl:end-5" />}
          {airport && variant === "point" && <ChevronDown className="h-4 w-4 shrink-0 text-brand" />}
        </PopoverTrigger>

        <PopoverContent
          align="start"
          anchor={cellAnchor(id)}
          className={`w-88 rounded-2xl ${pickerClass}`}
        >
          {airport ? (
            <>
              <PickerHeader title={t("chooseAirport")} onClose={() => setOpen(false)} />
              <div className="flex flex-col divide-y divide-border">
                {airportPoints(locale).map((point) => {
                  const isActive = value?.lat === point.lat && value.lng === point.lng;
                  return (
                    <button
                      key={point.address}
                      type="button"
                      aria-pressed={isActive}
                      className={`${pickerRowClass} ${isActive ? pickerRowActiveClass : ""}`}
                      onClick={() => select(point)}
                    >
                      <Plane className="h-4 w-4 shrink-0 text-brand" />
                      <span className="flex-1">{point.address}</span>
                      {isActive && <Check className="h-4 w-4 shrink-0 text-brand" />}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-border p-3">
                <PlaceSearchForm places={places} autoFocus className="rounded-lg bg-muted" />
              </div>
              <div className="flex flex-col divide-y divide-border">
                {message && (
                  <p role="status" className="px-4 py-3 text-sm text-destructive">
                    {message}
                  </p>
                )}
                {results.map((point) => (
                  <button
                    key={`${point.lat},${point.lng}`}
                    type="button"
                    className={pickerRowClass}
                    onClick={() => select(point)}
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-brand" />
                    <span className="line-clamp-2">{point.address}</span>
                  </button>
                ))}
                {typed.length >= 2 && (
                  <button type="button" className={pickerRowClass} onClick={() => select({ address: typed })}>
                    <Check className="h-4 w-4 shrink-0 text-brand" />
                    {t("useTyped", { text: typed })}
                  </button>
                )}
                <button type="button" disabled={locating} className={pickerRowClass} onClick={locate}>
                  <Compass className="h-4 w-4 shrink-0 text-brand" />
                  {t(locating ? "locating" : "useCurrentLocation")}
                </button>
                <button
                  type="button"
                  className={pickerRowClass}
                  onClick={() => {
                    setOpen(false);
                    setMapOpen(true);
                  }}
                >
                  <MapIcon className="h-4 w-4 shrink-0 text-brand" />
                  {t("chooseFromMap")}
                </button>
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>

      {mapOpen && (
        <MapPickerDialog
          open
          onOpenChange={setMapOpen}
          initialLocation={hasCoordinates(value) ? value : null}
          onConfirm={(point) => {
            select(point);
            setMapOpen(false);
          }}
        />
      )}
    </Field>
  );
}
