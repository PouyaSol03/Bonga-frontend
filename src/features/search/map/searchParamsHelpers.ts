import { filterableParamKeys } from "./constants";
import { pruneInvalidFiltersForFormCode } from "../filters/formCodeFilterPruning";
import type { SearchFilterChip } from "../searchMapData";
import type { SearchMapMode } from "./types";

export function getSearchParams() {
  return new URLSearchParams(window.location.search);
}

export function getSearchParamsFromSnapshot(search: string) {
  return new URLSearchParams(search);
}

export function getInitialSearchMode(): SearchMapMode {
  const urlView = getSearchParams().get("view");
  if (urlView === "list") return "list";
  if (urlView === "map") return "map";
  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem("bonga_search_last_mode");
    if (stored === "list") return "list";
  }
  return "map";
}

export function writeSearchParams(
  params: URLSearchParams,
  navigate: (to: string, options?: { replace?: boolean }) => void,
  options: { replace?: boolean } = {},
) {
  const queryString = params.toString();
  const nextUrl = queryString ? `/search?${queryString}` : "/search";
  navigate(nextUrl, { replace: options.replace !== false });
}

export function getFilterOpenTarget(chip: SearchFilterChip): string {
  if (chip.id === "category") return "category";
  if (chip.id === "neighborhood") return "neighborhood";
  if (chip.id === "area") return "area";
  if (chip.id === "price") return "price";
  if (chip.id === "rooms") return "rooms";
  if (chip.id === "floor") return "floor";
  if (chip.id === "building_age") return "age";

  return "filters";
}

export function buildFilterPageUrl(chip: SearchFilterChip) {
  const params = getSearchParams();
  const target = getFilterOpenTarget(chip);

  params.set("focus", target);

  return `/search/filter?${params.toString()}`;
}

const EXTRA_FILTERABLE_PARAM_KEYS = [
  "mortgage_price_min",
  "mortgage_price_max",
  "rent_price_min",
  "rent_price_max",
  "daily_price_min",
  "daily_price_max",
  "has_loan",
  "exchange_with",
];

export function getActiveFilterCount(params: URLSearchParams) {
  const formCode = params.get("form_code") || params.get("from_code") || "";
  const effectiveParams = formCode
    ? pruneInvalidFiltersForFormCode(new URLSearchParams(params), formCode)
    : params;
  const uniqueFilterKeys = new Set<string>();

  for (const key of [...filterableParamKeys, ...EXTRA_FILTERABLE_PARAM_KEYS]) {
    if (!effectiveParams.get(key)) continue;

    if (key === "from_code") {
      uniqueFilterKeys.add("form_code");
      continue;
    }

    if (key === "category_id") {
      uniqueFilterKeys.add("category_id");
      continue;
    }

    if (key === "neighborhoods") {
      uniqueFilterKeys.add("neighborhood_id");
      continue;
    }

    if (key.endsWith("_min") || key.endsWith("_max")) {
      uniqueFilterKeys.add(key.slice(0, -4));
      continue;
    }

    uniqueFilterKeys.add(key);
  }

  return uniqueFilterKeys.size;
}
