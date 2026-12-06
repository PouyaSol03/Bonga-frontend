import { expect, test } from "vitest";
import { createHash } from "node:crypto";
import {
  normalizeExactFilterValue,
  normalizeRangeNumber,
  formatPersianGroupedNumberInput,
} from "../../src/features/search/filters/numberValues";
import { readInitialFiltersFromUrl } from "../../src/features/search/filters/readInitialFilters";
import { buildSearchUrl } from "../../src/features/search/filters/buildSearchUrl";
import { getBackToSearchPath } from "../../src/features/search/filters/filterNavigation";
import { getFilterBlocks } from "../../src/features/search/filters/filterBlocks";
import { groupFilterBlocks } from "../../src/features/search/filters/blockGrouping";
import {
  categoryGroupsByTransaction,
  transactionTabs,
} from "../../src/features/search/filters/categories";
import { rememberNeighborhoodNames } from "../../src/features/search/filters/neighborhoodValues";
import { applyQuickFilterToParams } from "../../src/features/search/components/quick-filter/quickFilterParams";
import {
  getDynamicFilterChips,
  removeFilterFromSearch,
} from "../../src/features/search/map/chipHelpers";

const visit = (search = "") => window.history.replaceState({}, "", `/search/filters${search}`);

test("preserves every category's ordered block configuration and options", () => {
  const matrix = transactionTabs.flatMap(({ value }) =>
    categoryGroupsByTransaction[value].flatMap(({ items }) =>
      items.map((category) => ({
        transaction: value,
        category,
        blocks: getFilterBlocks(value, category),
        grouped: groupFilterBlocks(getFilterBlocks(value, category)),
      })),
    ),
  );
  expect(createHash("sha256").update(JSON.stringify(matrix)).digest("hex")).toMatchInlineSnapshot(
    `"22ae0d43c0cac12c20f3701f304c082159e1e5661d59d231793275abcaf88734"`,
  );
  expect(getFilterBlocks("sale")).toEqual([]);
});

test.each([
  ["همکف", "0"],
  ["بدون", "0"],
  [" ۳ اتاق ", "3"],
  ["۴۰ و بیشتر", "40"],
  ["۵۰+ نفر", "50"],
  ["نوساز", "نوساز"],
  [undefined, ""],
])("normalizes exact selection %s", (input, expected) => {
  expect(normalizeExactFilterValue(input)).toBe(expected);
});

test("preserves numeric input grouping and decimal handling", () => {
  expect(normalizeRangeNumber("۱،۲۳۴.۵ تومان")).toBe("1234.5");
  expect(formatPersianGroupedNumberInput("1234567.5")).toBe("۱،۲۳۴،۵۶۷.۵");
  expect(formatPersianGroupedNumberInput("")).toBe("");
});

test("reads aliases, flags, multi selections, ranges and shared range identity", () => {
  visit(
    "?from_code=sale-land&area_min=20&price_min=1200&floor=1_2&rooms=3،4&building_age=5,6&neighborhoods=7_8&land_use=مسکونی_اداری&has_image=1&has_video=false&is_special=true&has_loan=1&loan_amount=9&land_area_max=70&custom=x",
  );
  const state = readInitialFiltersFromUrl();
  expect(state.transaction).toBe("sale");
  expect(state.category).toBe("land");
  expect(state.ranges.meterage).toBe(state.ranges.projectMeterage);
  expect(state.ranges.price).toBe(state.ranges.projectPrice);
  expect(state.ranges.landArea).toEqual({ minimum: "", maximum: "70" });
  expect(state.ranges.price?.minimum).toBe("۱،۲۰۰");
  expect(state.multis).toMatchObject({
    floor: ["1", "2"],
    rooms: ["3", "4"],
    age: ["5", "6"],
    usageType: ["مسکونی", "اداری"],
  });
  expect(state.neighborhoods).toEqual([
    { id: "7", name: "7" },
    { id: "8", name: "8" },
  ]);
  expect([state.featured, state.hasPhoto, state.hasVideo, state.toggles.hasLoan]).toEqual([
    true,
    true,
    false,
    true,
  ]);
  expect(state.loanAmount).toBe("9");
  expect(state.singles.custom).toBeUndefined();
});

test("keeps daily price aliases and category focus precedence", () => {
  visit(
    "?form_code=daily-apartment-suite&price_min=100&normal_daily_price_min=200&daily_price_max=300&focus=category",
  );
  const state = readInitialFiltersFromUrl();
  expect(state.category).toBeUndefined();
  expect(state.ranges.dailyPrice).toEqual({ minimum: "", maximum: "300" });
});

test("serializes defaults, aliases and unknown params without navigation keys", () => {
  visit(
    "?form_code=sale-apartment&category_id=3&categoryId=4&focus=price&custom=keep&loan_amount=99&loan_installment=88",
  );
  const state = readInitialFiltersFromUrl();
  state.ranges.meterage = { minimum: "۵۰", maximum: "۱۲۰" };
  state.multis.rooms = ["۳ اتاق", "۴ اتاق"];
  state.singles.rooms = "1";
  state.multis.facilities = ["parking", "elevator"];
  const url = new URL(buildSearchUrl(state), window.location.origin);
  expect(url.pathname).toBe("/search");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    form_code: "sale-apartment",
    from_code: "sale-apartment",
    custom: "keep",
    view: "map",
    area_min: "50",
    area_max: "120",
    rooms: "3_4",
    facilities: "parking_elevator",
  });
});

test("restricts return paths and preserves safe destination query precedence", () => {
  visit("?returnTo=%2Fdashboard%3Fview%3Dlist%26custom%3Dtarget&custom=source&focus=price");
  expect(getBackToSearchPath()).toBe("/dashboard?view=list&custom=target");
  const url = new URL(buildSearchUrl(readInitialFiltersFromUrl()), window.location.origin);
  expect(url.pathname).toBe("/dashboard");
  expect(url.searchParams.get("custom")).toBe("target");
  expect(url.searchParams.get("view")).toBe("list");
  for (const unsafe of ["https://evil.test", "//evil.test", "relative"]) {
    visit(`?returnTo=${encodeURIComponent(unsafe)}&focus=price&custom=keep`);
    expect(getBackToSearchPath("/fallback")).toBe("/fallback?custom=keep");
    expect(buildSearchUrl(readInitialFiltersFromUrl(), "/fallback")).toBe(
      "/fallback?custom=keep&view=map",
    );
  }
});

test("serializes permit aliases, office toggles, office document type, and featured flag", () => {
  visit("?form_code=sale-office");
  const state = readInitialFiltersFromUrl();
  state.featured = true;
  state.toggles.constructionPermit = true;
  state.toggles.commercialPermit = true;
  state.toggles.managementRoom = true;
  state.toggles.conferenceRoom = true;
  state.toggles.receptionHall = true;
  state.singles.officeDocumentType = "دائم";

  const enabledUrl = new URL(buildSearchUrl(state), window.location.origin);
  expect(enabledUrl.searchParams.get("is_special")).toBe("true");
  expect(enabledUrl.searchParams.get("build_permit")).toBe("true");
  expect(enabledUrl.searchParams.get("commercial_permit")).toBe("true");
  expect(enabledUrl.searchParams.get("management_room")).toBe("true");
  expect(enabledUrl.searchParams.get("conference_room")).toBe("true");
  expect(enabledUrl.searchParams.get("reception_hall")).toBe("true");
  expect(enabledUrl.searchParams.get("office_document_type")).toBe("دائم");

  state.featured = false;
  state.toggles.constructionPermit = false;
  state.toggles.commercialPermit = false;
  state.toggles.managementRoom = false;
  state.toggles.conferenceRoom = false;
  state.toggles.receptionHall = false;
  state.singles.officeDocumentType = undefined;

  const disabledUrl = new URL(buildSearchUrl(state), window.location.origin);
  for (const key of [
    "is_special",
    "build_permit",
    "commercial_permit",
    "management_room",
    "conference_room",
    "reception_hall",
    "office_document_type",
  ]) {
    expect(disabledUrl.searchParams.has(key)).toBe(false);
  }
});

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
