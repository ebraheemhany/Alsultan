import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { MapPoint } from "@/lib/booking/types";

/** البحث عن مكان في مصر بالاسم، في خانة المكان وفي شباك الخريطة */
export function usePlaceSearch(noResults: string) {
  const t = useTranslations("SearchBar");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MapPoint[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const typed = query.trim();
  const canSearch = typed.length >= 2 && !searching;

  const search = async () => {
    if (!canSearch) return;
    setSearching(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/geocode?${new URLSearchParams({ q: typed, locale })}`);
      if (!response.ok) throw new Error(`Geocode failed: ${response.status}`);
      const data: { results: MapPoint[] } = await response.json();
      setResults(data.results);
      if (data.results.length === 0) setMessage(noResults);
    } catch {
      setResults([]);
      setMessage(t("searchFailed"));
    } finally {
      setSearching(false);
    }
  };

  /** بيقفل قائمة النتايج ويسيب اللي مكتوب */
  const clearResults = useCallback(() => {
    setResults([]);
    setMessage(null);
  }, []);

  return { query, setQuery, typed, canSearch, search, searching, results, message, clearResults };
}
