import { getListingFromFormCode } from "./categories";
import { filterFieldParamMap } from "./fieldParams";
import { getFilterBlocks } from "./filterBlocks";

const UNIVERSAL_PARAMS = new Set([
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
]);

function addFieldParamKeys(allowed: Set<string>, fieldId: string, isRange: boolean) {
  if (fieldId === "meterage" || fieldId === "projectMeterage") {
    allowed.add("area_min");
    allowed.add("area_max");
  } else if (fieldId === "price" || fieldId === "projectPrice" || fieldId === "dailyPrice") {
    allowed.add("price_min");
    allowed.add("price_max");
  } else if (fieldId === "rooms" || fieldId === "projectRooms") {
    allowed.add("rooms");
  } else if (fieldId === "floor" || fieldId === "projectFloors") {
    allowed.add("floor");
  } else if (fieldId === "age") {
    allowed.add("building_age");
  } else if (fieldId === "exchangeWith") {
    allowed.add("exchange_with");
  }

  const paramKey = filterFieldParamMap[fieldId];
  if (!paramKey) return;

  if (isRange) {
    allowed.add(`${paramKey}_min`);
    allowed.add(`${paramKey}_max`);
    allowed.add(paramKey);
  } else {
    allowed.add(paramKey);
  }
}

export function getAllowedFilterParamsForFormCode(formCode: string): Set<string> | null {
  const listing = getListingFromFormCode(formCode);
  if (!listing) return null;

  const blocks = getFilterBlocks(listing.transaction, listing.category);
  const allowed = new Set<string>(UNIVERSAL_PARAMS);

  for (const block of blocks) {
    switch (block.kind) {
      case "range-group":
        for (const item of block.blocks) {
          addFieldParamKeys(allowed, item.id, true);
        }
        break;
      case "range":
        addFieldParamKeys(allowed, block.id, true);
        break;
      case "single":
      case "multi":
      case "toggle":
      case "date":
      case "time":
        addFieldParamKeys(allowed, block.id, false);
        break;
      case "loan":
        allowed.add("has_loan");
        allowed.add("loan_amount");
        allowed.add("loan_installment");
        break;
      case "advertiser":
        allowed.add("owner_type");
        break;
      case "publicationTime":
        allowed.add("published_at");
        break;
      case "adFlags":
        allowed.add("is_special");
        allowed.add("has_image");
        allowed.add("has_video");
        break;
      default:
        break;
    }
  }

  return allowed;
}

export function pruneInvalidFiltersForFormCode(params: URLSearchParams, formCode: string) {
  const allowed = getAllowedFilterParamsForFormCode(formCode);
  if (!allowed) return params;

  for (const key of Array.from(params.keys())) {
    if (!allowed.has(key)) {
      params.delete(key);
    }
  }

  return params;
}
