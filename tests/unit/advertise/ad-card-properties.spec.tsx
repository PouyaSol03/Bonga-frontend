import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { AdCardBody, type AdCardData, truncateAdCardText } from "../../../src/features/advertisements/components/AdCard";

const ad: AdCardData = {
  id: 42, title: "عنوان", agency: "آژانس", status: "فعال", imageCount: "۳",
  priceLabelPrimary: "", pricePrimary: "۱۰۰", priceLabelSecondary: "", priceSecondary: "۲۰۰",
  area: "۱۲۰ متر", rooms: "۲ اتاق", year: "ساخت ۵", landArea: "۳۰۰",
  documentType: "سند", commercialPosition: "نبش", landPosition: "شمالی", floor: "۳",
  buildingArea: "۲۰۰", capacity: "۶ نفر", stars: "۴ ستاره", rentalPeriod: "شبانه",
  projectType: "اداری", totalFloors: "۱۰ طبقه", totalUnits: "۲۰ واحد", builderShare: "۴۰٪",
  currentStatus: "در حال ساخت", timeAndLocation: "اکنون تهران", imageClassName: "custom-image", badges: ["فوری", "ویژه", "جدید"],
};

function body(overrides: Partial<AdCardData>, hasSecondaryPrice = true, showBadges = true) {
  return renderToStaticMarkup(<AdCardBody ad={{ ...ad, ...overrides }} hasSecondaryPrice={hasSecondaryPrice} showBadges={showBadges} />);
}

const cases: Record<string, Partial<AdCardData>> = {
  ...Object.fromEntries([
    "sale-apartment", "sale-land", "sale-garden-villa", "sale-office", "sale-commercial", "sale-factory", "sale-hotel",
    "rent-apartment", "rent-villa-house", "rent-hotel", "rent-office", "rent-commercial", "rent-factory",
    "daily-apartment-suite", "daily-garden-villa", "daily-hotel", "daily-office-booth", "project-presale", "project-partnership",
  ].map((formCode) => [formCode, { formCode }])),
  default: { commercialPosition: "", landPosition: "", landArea: "" },
  commercialFallback: {}, factoryFallback: { commercialPosition: "" },
  landFallback: { commercialPosition: "", landPosition: "", rooms: "" },
  partnershipPrecedence: { formCode: "daily-hotel-presale-partnership" },
  presalePrecedence: { formCode: "rent-hotel-presale" },
  persianDaily: { title: "اجاره روزانه اقامتگاه" },
  persianRent: { title: "رهن سوله" }, persianSale: { category: "کلنگی" },
  englishCategory: { category: " OFFICE " },
  customProperties: { properties: [{ icon: <b>icon</b>, value: " سفارشی " }, { icon: null, value: "-" }, { icon: null, value: " " }] },
  emptyProperties: { properties: [] }, filteredProperties: { properties: [{ icon: null, value: "-" }] },
  blankValues: { area: "-", rooms: " ", year: "ساخت", documentType: "", commercialPosition: "" },
  newBuilding: { formCode: "sale-apartment", year: "ساخت نوساز" },
  explicitAge: { formCode: "sale-apartment", year: "۵ سال" },
  blankArea: { formCode: "sale-apartment", area: "متر مربع" },
  rentLabels: { formCode: "rent-office", priceLabelPrimary: "ودیعه", priceLabelSecondary: "ودیعه:" },
  totalLabel: { formCode: "sale-office", priceLabelPrimary: "قیمت کل:" },
  sharePrice: { formCode: "partnership", builderShare: "", pricePrimary: "۵۰%" },
  shareNegotiable: { formCode: "partnership", builderShare: "", pricePrimary: "توافقی" },
  sharePercent: { formCode: "partnership", builderShare: "۳۰ درصد" },
  presaleFallback: { formCode: "presale", projectType: "" },
  factoryLandFallback: { formCode: "rent-factory", buildingArea: "" },
  hotelAreaFallback: { formCode: "sale-hotel", landArea: "" },
};

describe("AdCard property and price characterization", () => {
  test("preserves exact category-dependent markup", () => {
    const hashes = Object.fromEntries(Object.entries(cases).map(([name, overrides]) => [name,
      createHash("sha256").update(body(overrides)).digest("hex"),
    ]));
    expect(hashes).toMatchInlineSnapshot(`
      {
        "blankArea": "36549cf5662fcb19b839dcd29898de42b03f0f10efe4d483ef4a42b00fd804c9",
        "blankValues": "7a30033c6b727e44174d3f9be2a26811926a0005aadd5c9e2ad1e412619b20ae",
        "commercialFallback": "208a6a3b652194d5dcb14f240f50d382bfcf733ce81162e1422c9843754776e6",
        "customProperties": "b7c79d06753b8476511412e3fbe9f5f86e89bc5835203fee542441c3c81af20c",
        "daily-apartment-suite": "257ff70653a54ac77d672bc9884b65ad0a69cf114864ea983eade93b945efda2",
        "daily-garden-villa": "e3727e5e56d135635e230fe44081275d5373c2e93d2f3fe0729b63825fd9c5cb",
        "daily-hotel": "dce507c40fd7be09d2e490353206165622ae3b38c78614de426b396657901b71",
        "daily-office-booth": "f06e78568d26f98ba12db4bbd50ceb2911f3eb7d4ba46da417696fea28bfc9b3",
        "default": "3a3dc55055ffb6223c10f329b19f712ae66d25e14f728502079b7ba02b119e02",
        "emptyProperties": "208a6a3b652194d5dcb14f240f50d382bfcf733ce81162e1422c9843754776e6",
        "englishCategory": "3a3dc55055ffb6223c10f329b19f712ae66d25e14f728502079b7ba02b119e02",
        "explicitAge": "7f5896a57ae8ffa425fb572f2ec8d934d94c5a35c6547e442fec22ad228989a1",
        "factoryFallback": "3c35603685b8f09c847e1d54fa7277cb4ea4a6eca62d0aac206e61066924c885",
        "factoryLandFallback": "e317f8c07f505646ab25f866b046f5e4bf58f6e761cdbad93e0c0d59250a3e4c",
        "filteredProperties": "31a28bacf8ac66e0ece92f540fcd06e1ef6f094bc0c1982791ddf86ca1bfcb28",
        "hotelAreaFallback": "025548eaac5c6a7bffb27291ed5a713dd18ec63c893270d78ebc1fd2b8098f6f",
        "landFallback": "14a62bf25d048f32a932918e7f2af42a431c7a8a2ce870bb387a0d7d3e8860a0",
        "newBuilding": "627bbc703092f44a95de89d156091322085c229b3f32b5ca791ceab31c4542e7",
        "partnershipPrecedence": "30b6d719faa593ff640822ddd72f4bd367ea2675682b32b152be17c589504920",
        "persianDaily": "8707a83834f3869a8529a114561e599d964ee48066a63b69f16c39a32d9b3fa9",
        "persianRent": "5ffd4562f2b1ec73ad9df43ca116f9d0f3b35c9a3085fbeb3a314ef78a78e21f",
        "persianSale": "14a62bf25d048f32a932918e7f2af42a431c7a8a2ce870bb387a0d7d3e8860a0",
        "presaleFallback": "eddec135bb097691a4b99fca9d1e62edfa720868d4231f2d1eb8aa1752fca2ac",
        "presalePrecedence": "cf06f7de71af6198c5f27b911004f162cf576dea843f334829def609dd8a2028",
        "project-partnership": "30b6d719faa593ff640822ddd72f4bd367ea2675682b32b152be17c589504920",
        "project-presale": "cf06f7de71af6198c5f27b911004f162cf576dea843f334829def609dd8a2028",
        "rent-apartment": "21ab10b02fb961541b3e66177c4f292cadb8b2dafa047fa35c9fa10b278ed83b",
        "rent-commercial": "057a98bdae3041be801952d7e72cb1884d7a96123eab719e8210a3eaa3ef26aa",
        "rent-factory": "a885c50c8f9fa9ef9c8735f54e45abf27ecd5d54c07d588a935d2c6063f4e548",
        "rent-hotel": "185dba75a870a5dca5433965161f5516bf76e7f46320c0e8f6c7044b52628229",
        "rent-office": "057a98bdae3041be801952d7e72cb1884d7a96123eab719e8210a3eaa3ef26aa",
        "rent-villa-house": "21ab10b02fb961541b3e66177c4f292cadb8b2dafa047fa35c9fa10b278ed83b",
        "rentLabels": "be64888f1a25fbef63dcf2dd1dc9bb9bf62be7584737bdb66e5cf8d2ab1bc7d8",
        "sale-apartment": "7f5896a57ae8ffa425fb572f2ec8d934d94c5a35c6547e442fec22ad228989a1",
        "sale-commercial": "208a6a3b652194d5dcb14f240f50d382bfcf733ce81162e1422c9843754776e6",
        "sale-factory": "3c35603685b8f09c847e1d54fa7277cb4ea4a6eca62d0aac206e61066924c885",
        "sale-garden-villa": "3a3dc55055ffb6223c10f329b19f712ae66d25e14f728502079b7ba02b119e02",
        "sale-hotel": "8f7c159ae6146b992cf1e04d560b9595a5704aaa8a30bac31daeb733396567e8",
        "sale-land": "14a62bf25d048f32a932918e7f2af42a431c7a8a2ce870bb387a0d7d3e8860a0",
        "sale-office": "3a3dc55055ffb6223c10f329b19f712ae66d25e14f728502079b7ba02b119e02",
        "shareNegotiable": "f9b7b5f45d33c3e529fc4e958c598f34a5a4516dbd2cfff4a00b5584144c6428",
        "sharePercent": "3e821922f82d36998f13ffd13592a554c6105923767f1a478a536cac8cfc4ca7",
        "sharePrice": "83939f711f7c5f750430cb3bb03caa1af03b619c2a4d4dad3664d42aa601a030",
        "totalLabel": "3a3dc55055ffb6223c10f329b19f712ae66d25e14f728502079b7ba02b119e02",
      }
    `);
  });

  test("preserves secondary price and badges flags", () => {
    const hashes = Object.fromEntries(["sale-apartment", "rent-apartment", "daily-hotel", "presale", "partnership"].flatMap((formCode) =>
      [false, true].flatMap((secondary) => [false, true].map((badges) => [
        `${formCode}/${secondary}/${badges}`, createHash("sha256").update(body({ formCode }, secondary, badges)).digest("hex"),
      ])),
    ));
    expect(hashes).toMatchInlineSnapshot(`
      {
        "daily-hotel/false/false": "dbaad25fde5f56a55442cead32c93f93a3547aa835809ee4c53e8762508de0c8",
        "daily-hotel/false/true": "d162ad8d53c8b63d8e3a7309b836472ad87be55996e3095b5d0ecd566cc3d843",
        "daily-hotel/true/false": "fb18a1a3afb77452ee634768d39a28836b5eb54d0c94b88e13301662c8f72c08",
        "daily-hotel/true/true": "dce507c40fd7be09d2e490353206165622ae3b38c78614de426b396657901b71",
        "partnership/false/false": "00d11ac45ba64cc9af6622dd4373711f56ab41fd046439c468d1e3adcc121583",
        "partnership/false/true": "30b6d719faa593ff640822ddd72f4bd367ea2675682b32b152be17c589504920",
        "partnership/true/false": "00d11ac45ba64cc9af6622dd4373711f56ab41fd046439c468d1e3adcc121583",
        "partnership/true/true": "30b6d719faa593ff640822ddd72f4bd367ea2675682b32b152be17c589504920",
        "presale/false/false": "567aab0d31d58524e9a27793da0f0416b795d8f7689a01912188e1f588b5aa00",
        "presale/false/true": "1afa041e3ba2aec2bcc7aea230216aaeb54da6c63cf1b04eb5191e2a26c7550c",
        "presale/true/false": "654afadbc5bf30b598c96981a76ceb37f18d9e4fb2fe26ba87e561286b5cdcfa",
        "presale/true/true": "cf06f7de71af6198c5f27b911004f162cf576dea843f334829def609dd8a2028",
        "rent-apartment/false/false": "994095deaf6dc1751650c158d89742beec8ade978985f90b7a5280ab38364f76",
        "rent-apartment/false/true": "655a2aaa1d96002793d76282bc90ebc95a419e9e03b3c19168c925a7e5794d75",
        "rent-apartment/true/false": "d2ee6b63bfa62e15be4e889c5e894962f6a0a29c1a852e7dd040aaba294ab4d3",
        "rent-apartment/true/true": "21ab10b02fb961541b3e66177c4f292cadb8b2dafa047fa35c9fa10b278ed83b",
        "sale-apartment/false/false": "68f1fc6ace0d40a56e76437af3be9e5f26c5af4093eb584eef0c804f9b8ae7dc",
        "sale-apartment/false/true": "7f5896a57ae8ffa425fb572f2ec8d934d94c5a35c6547e442fec22ad228989a1",
        "sale-apartment/true/false": "68f1fc6ace0d40a56e76437af3be9e5f26c5af4093eb584eef0c804f9b8ae7dc",
        "sale-apartment/true/true": "7f5896a57ae8ffa425fb572f2ec8d934d94c5a35c6547e442fec22ad228989a1",
      }
    `);
  });

  test("preserves title truncation boundaries and trailing whitespace", () => {
    expect(truncateAdCardText("a".repeat(50))).toBe("a".repeat(50));
    expect(truncateAdCardText("a".repeat(51))).toBe(`${"a".repeat(49)}…`);
    expect(truncateAdCardText(`${"a".repeat(48)}   `)).toBe(`${"a".repeat(48)}…`);
  });
});
