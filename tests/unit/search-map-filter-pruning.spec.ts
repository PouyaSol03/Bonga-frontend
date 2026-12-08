import { expect, test } from "vitest";
import { readInitialFiltersFromUrl } from "../../src/features/search/filters/readInitialFilters";
import { buildSearchUrl } from "../../src/features/search/filters/buildSearchUrl";
import { rememberNeighborhoodNames } from "../../src/features/search/filters/neighborhoodValues";
import { applyQuickFilterToParams } from "../../src/features/search/components/quick-filter/quickFilterParams";
import {
  getDynamicFilterChips,
  removeFilterFromSearch,
} from "../../src/features/search/map/chipHelpers";

const visit = (search = "") => window.history.replaceState({}, "", `/search/filters${search}`);

test("renders removable chips for all active filters and removes them on x click", () => {
  const search =
    "?form_code=sale-office&management_room=true&conference_room=true&reception_hall=true&office_document_type=%D8%AF%D8%A7%D8%A6%D9%85&owner_type=agency";
  window.history.replaceState({}, "", `/search${search}`);

  const chips = getDynamicFilterChips(search);
  const labels = chips.map((c) => c.label);
  expect(labels).toContain("اتاق مدیریت");
  expect(labels).toContain("اتاق کنفرانس");
  expect(labels).toContain("سالن پذیرش");
  expect(labels).toContain("سند اداری: دائم");
  expect(labels).toContain("آگهی دهنده: آژانس املاک");

  const hotelChips = getDynamicFilterChips("?form_code=sale-hotel&hotel_stars=1");
  expect(hotelChips.map((c) => c.label)).toContain("رتبه اقامتگاه: ۱");

  const mgmtChip = chips.find((c) => c.label === "اتاق مدیریت")!;
  expect(mgmtChip.removable).toBe(true);
  expect(mgmtChip.isActive).toBe(true);

  let navigatedTo = "";
  removeFilterFromSearch(mgmtChip, (to) => {
    navigatedTo = to;
  });
  const nextParams = new URL(navigatedTo, window.location.origin).searchParams;
  expect(nextParams.has("management_room")).toBe(false);
  expect(nextParams.has("conference_room")).toBe(true);
});

test("prunes invalid filters when switching form_code", () => {
  const params = new URLSearchParams("form_code=sale-apartment&floor=2&rooms=3&area_min=80");
  applyQuickFilterToParams(params, "category", {
    areaMaximum: "",
    areaMinimum: "",
    category: "land",
    priceMaximum: "",
    priceMinimum: "",
    selectedChoices: [],
    selectedNeighborhoodIds: [],
    transaction: "sale",
  });

  expect(params.get("form_code")).toBe("sale-land");
  expect(params.has("floor")).toBe(false);
  expect(params.has("rooms")).toBe(false);
  expect(params.has("area_min")).toBe(false);
});

test("resolves searched neighborhood names instead of raw IDs", () => {
  rememberNeighborhoodNames([
    { id: 78, name: "تهرانپارس" },
    { id: 79, name: "نارمک" },
  ]);
  visit("?form_code=sale-apartment&neighborhood_id=78_79");
  const state = readInitialFiltersFromUrl();
  expect(state.neighborhoods).toEqual([
    { id: "78", name: "تهرانپارس" },
    { id: "79", name: "نارمک" },
  ]);
});

test("does not leak aliased range params when round-tripping area or price", () => {
  visit("?form_code=daily-office-booth&price_min=100000&price_max=100000000&area_min=50&area_max=120");
  const state = readInitialFiltersFromUrl();
  const url = new URL(buildSearchUrl(state), window.location.origin);

  expect(url.searchParams.get("price_min")).toBe("100000");
  expect(url.searchParams.get("price_max")).toBe("100000000");
  expect(url.searchParams.get("area_min")).toBe("50");
  expect(url.searchParams.get("area_max")).toBe("120");

  for (const leakedKey of [
    "daily_price_min",
    "daily_price_max",
    "rent_price_min",
    "rent_price_max",
    "mortgage_price_min",
    "mortgage_price_max",
    "land_area_min",
    "land_area_max",
    "building_area_min",
    "building_area_max",
  ]) {
    expect(url.searchParams.has(leakedKey)).toBe(false);
  }
});
