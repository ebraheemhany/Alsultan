import { useTranslations } from "next-intl";
import { MapPin, Search } from "lucide-react";
import type { usePlaceSearch } from "./usePlaceSearch";

/** خانة البحث عن مكان. النتايج بيعرضها اللي بيستخدمها */
export function PlaceSearchForm({
  places: { query, setQuery, canSearch, search, searching },
  autoFocus,
  className = "",
}: {
  places: ReturnType<typeof usePlaceSearch>;
  autoFocus?: boolean;
  className?: string;
}) {
  const t = useTranslations("SearchBar");
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        // القائمة والشباك جوه فورم الحجز في React، فلازم الحدث مايوصلوش
        event.stopPropagation();
        void search();
      }}
      className={`flex items-center gap-2 py-1.5 ps-3 pe-1.5 focus-within:ring-2 focus-within:ring-primary ${className}`}
    >
      <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        autoFocus={autoFocus}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        enterKeyHint="search"
        maxLength={200}
        className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 sm:text-sm"
      />
      <button
        type="submit"
        disabled={!canSearch}
        aria-label={t("searchPlace")}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
      >
        <Search className={`h-4 w-4 ${searching ? "animate-pulse" : ""}`} />
      </button>
    </form>
  );
}
