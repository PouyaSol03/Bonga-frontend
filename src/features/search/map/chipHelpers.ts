import { parseNumericValue, toPersianDigits } from "../../../shared/lib/numberUtils";
import { pruneInvalidFiltersForFormCode } from "../filters/formCodeFilterPruning";
import type { SearchFilterChip } from "../searchMapData";
import { formCodeLabels } from "./constants";
import {
  formatDynamicParamValue,
  getDynamicParamTitle,
  isMoneyParamKey,
} from "./dynamicChipLabels";
import {
  getActiveFilterCount,
  getSearchParams,
  getSearchParamsFromSnapshot,
  writeSearchParams,
} from "./searchParamsHelpers";
import type { SearchFilterChipId } from "./types";

const HANDLED_OR_NON_CHIP_PARAMS = new Set([
  "form_code",
  "from_code",
  "category_id",
  "categoryId",
  "neighborhood_id",
  "neighborhoods",
  "sub_neighborhood_id",
  "city_id",
  "query",
  "q",
  "qsearch",
  "view",
  "page",
  "per_page",
  "focus",
  "returnTo",
  "area_min",
  "area_max",
  "price_min",
  "price_max",
  "rooms",
  "floor",
  "building_age",
  "mortgage_price_min",
  "mortgage_price_max",
  "rent_price_min",
  "rent_price_max",
  "has_loan",
  "loan_amount",
  "loan_installment",
  "has_image",
  "has_video",
  "is_special",
]);

function formatCompactPrice(raw?: string | null): string | null | undefined {
  if (!raw) return raw;
  const num = parseNumericValue(raw);
  if (num === null) return raw;

  const formatPart = (val: number) =>
    toPersianDigits(
      new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(val).replace(".", "/"),
    );

  if (num >= 1_000_000_000) return `${formatPart(num / 1_000_000_000)} میلیارد`;
  if (num >= 1_000_000) return `${formatPart(num / 1_000_000)} میلیون`;
  if (num >= 1_000) return `${formatPart(num / 1_000)} هزار`;
  return toPersianDigits(String(num));
}

export function formatRangeChipLabel(
  title: string,
  minimum?: string | null,
  maximum?: string | null,
) {
  const isZeroMin = minimum === "0" || minimum === "۰";
  if (isZeroMin && maximum) {
    return `${title}: تا ${toPersianDigits(maximum)}`;
  }
  if (minimum && maximum)
    return `${title}: از ${toPersianDigits(minimum)} تا ${toPersianDigits(maximum)}`;
  if (minimum) return `${title}: از ${toPersianDigits(minimum)}`;
  if (maximum) return `${title}: تا ${toPersianDigits(maximum)}`;

  return title;
}

function formatMultiRangeChipLabel(title: string, raw: string) {
  const items = raw.split("_").filter(Boolean);
  if (items.length <= 1) {
    return `${title}: ${toPersianDigits(items[0] ?? "")}`;
  }
  const first = items[0];
  const last = items[items.length - 1];
  if (first === "0" || first === "۰") {
    return `${title}: تا ${toPersianDigits(last)}`;
  }
  return `${title}: از ${toPersianDigits(first)} تا ${toPersianDigits(last)}`;
}

export function orderResultHeaderChips(chips: SearchFilterChip[]) {
  const [filtersChip, ...filterChips] = chips;
  const activeChips = filterChips.filter((chip) => chip.isActive);
  const inactiveChips = filterChips.filter((chip) => !chip.isActive);

  return filtersChip
    ? [filtersChip, ...activeChips, ...inactiveChips]
    : [...activeChips, ...inactiveChips];
}

export function getDynamicFilterChips(search: string): SearchFilterChip[] {
  const rawParams = getSearchParamsFromSnapshot(search);
  const formCode = rawParams.get("form_code") || rawParams.get("from_code") || "";
  const params = formCode ? pruneInvalidFiltersForFormCode(rawParams, formCode) : rawParams;
  const neighborhoods = (params.get("neighborhood_id") || params.get("neighborhoods") || "")
    .split(/[_،,]/)
    .filter(Boolean);
  const activeFilterCount = getActiveFilterCount(params);
  const chips: SearchFilterChip[] = [
    {
      id: "filters",
      label: activeFilterCount > 0 ? `${toPersianDigits(activeFilterCount)} فیلتر` : "فیلترها",
      isActive: activeFilterCount > 0,
    },
  ];

  chips.push({
    id: "category",
    label: formCode ? (formCodeLabels[formCode] ?? formCode) : "دسته‌بندی",
    isActive: Boolean(formCode),
    removable: false,
  });

  if (neighborhoods.length > 0) {
    chips.push({
      id: "neighborhood",
      label: `${toPersianDigits(neighborhoods.length)} محله`,
      isActive: true,
      removable: true,
    });
  } else {
    chips.push({ id: "neighborhood", label: "محله" });
  }

  if (params.get("area_min") || params.get("area_max")) {
    chips.push({
      id: "area",
      label: formatRangeChipLabel("متراژ", params.get("area_min"), params.get("area_max")),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("price_min") || params.get("price_max")) {
    chips.push({
      id: "price",
      label: formatRangeChipLabel(
        "قیمت",
        formatCompactPrice(params.get("price_min")),
        formatCompactPrice(params.get("price_max")),
      ),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("rooms")) {
    chips.push({
      id: "rooms",
      label: `اتاق: ${toPersianDigits(params.get("rooms")?.replace(/_/g, "، ") ?? "")}`,
      isActive: true,
      removable: true,
    });
  }

  if (params.get("floor")) {
    chips.push({
      id: "floor",
      label: formatMultiRangeChipLabel("طبقه", params.get("floor") ?? ""),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("building_age")) {
    chips.push({
      id: "building_age",
      label: formatMultiRangeChipLabel("سن ساخت", params.get("building_age") ?? ""),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("mortgage_price_min") || params.get("mortgage_price_max")) {
    chips.push({
      id: "mortgage_price" as SearchFilterChipId,
      label: formatRangeChipLabel(
        "رهن",
        formatCompactPrice(params.get("mortgage_price_min")),
        formatCompactPrice(params.get("mortgage_price_max")),
      ),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("rent_price_min") || params.get("rent_price_max")) {
    chips.push({
      id: "rent_price" as SearchFilterChipId,
      label: formatRangeChipLabel(
        "اجاره",
        formatCompactPrice(params.get("rent_price_min")),
        formatCompactPrice(params.get("rent_price_max")),
      ),
      isActive: true,
      removable: true,
    });
  }

  if (params.get("has_loan") === "true" || params.get("has_loan") === "1") {
    chips.push({
      id: "has_loan" as SearchFilterChipId,
      label: "دارای وام",
      isActive: true,
      removable: true,
    });
  }

  if (params.get("has_image") === "true" || params.get("has_image") === "1") {
    chips.push({
      id: "has_image" as SearchFilterChipId,
      label: "عکس‌دار",
      isActive: true,
      removable: true,
    });
  }

  if (params.get("has_video") === "true" || params.get("has_video") === "1") {
    chips.push({
      id: "has_video" as SearchFilterChipId,
      label: "ویدئودار",
      isActive: true,
      removable: true,
    });
  }

  if (params.get("is_special") === "true" || params.get("is_special") === "1") {
    chips.push({
      id: "is_special" as SearchFilterChipId,
      label: "آگهی ویژه",
      isActive: true,
      removable: true,
    });
  }

  const dynamicParamGroups = new Map<
    string,
    { min: string | null; max: string | null; value: string | null }
  >();

  params.forEach((value, key) => {
    if (!value || HANDLED_OR_NON_CHIP_PARAMS.has(key)) return;

    const baseKey = key.endsWith("_min")
      ? key.slice(0, -4)
      : key.endsWith("_max")
        ? key.slice(0, -4)
        : key;

    const entry = dynamicParamGroups.get(baseKey) ?? { min: null, max: null, value: null };
    if (key.endsWith("_min")) {
      entry.min = value;
    } else if (key.endsWith("_max")) {
      entry.max = value;
    } else {
      entry.value = value;
    }
    dynamicParamGroups.set(baseKey, entry);
  });

  dynamicParamGroups.forEach((entry, baseKey) => {
    const title = getDynamicParamTitle(baseKey, formCode);
    let label = title;

    if (entry.min || entry.max) {
      const formatBound = (val: string | null) =>
        isMoneyParamKey(baseKey) ? formatCompactPrice(val) : val;
      label = formatRangeChipLabel(title, formatBound(entry.min), formatBound(entry.max));
    } else if (entry.value) {
      const isBooleanTrue =
        entry.value === "true" || entry.value === "1" || entry.value === "دارد";
      label = isBooleanTrue
        ? title
        : `${title}: ${formatDynamicParamValue(baseKey, entry.value)}`;
    }

    chips.push({
      id: `param:${baseKey}` as SearchFilterChipId,
      label,
      isActive: true,
      removable: true,
    });
  });

  return orderResultHeaderChips(chips);
}

export function removeFilterFromSearch(
  chip: SearchFilterChip,
  navigate: (to: string, options?: { replace?: boolean }) => void,
) {
  const params = getSearchParams();

  switch (chip.id as SearchFilterChipId) {
    case "category":
      params.delete("form_code");
      params.delete("from_code");
      break;
    case "neighborhood":
      params.delete("neighborhood_id");
      params.delete("neighborhoods");
      break;
    case "area":
      params.delete("area_min");
      params.delete("area_max");
      params.delete("land_area_min");
      params.delete("land_area_max");
      params.delete("building_area_min");
      params.delete("building_area_max");
      break;
    case "price":
      params.delete("price_min");
      params.delete("price_max");
      params.delete("rent_price_min");
      params.delete("rent_price_max");
      params.delete("mortgage_price_min");
      params.delete("mortgage_price_max");
      params.delete("daily_price_min");
      params.delete("daily_price_max");
      break;
    case "rooms":
      params.delete("rooms");
      break;
    case "floor":
      params.delete("floor");
      break;
    case "building_age":
      params.delete("building_age");
      break;
    case "mortgage_price" as SearchFilterChipId:
      params.delete("mortgage_price_min");
      params.delete("mortgage_price_max");
      break;
    case "rent_price" as SearchFilterChipId:
      params.delete("rent_price_min");
      params.delete("rent_price_max");
      break;
    case "has_loan" as SearchFilterChipId:
      params.delete("has_loan");
      break;
    case "has_image" as SearchFilterChipId:
      params.delete("has_image");
      break;
    case "has_video" as SearchFilterChipId:
      params.delete("has_video");
      break;
    case "is_special" as SearchFilterChipId:
      params.delete("is_special");
      break;
    default:
      if (String(chip.id).startsWith("param:")) {
        const baseKey = String(chip.id).slice(6);
        params.delete(baseKey);
        params.delete(`${baseKey}_min`);
        params.delete(`${baseKey}_max`);
      }
      break;
  }

  params.delete("focus");
  writeSearchParams(params, navigate);
}
