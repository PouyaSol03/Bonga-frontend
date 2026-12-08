import { describe, expect, it } from "vitest";
import { buildPropertyInfoBadges } from "../../../src/features/advertisements/view/details/detailRows";
import { mapAdToDetails } from "../../../src/features/advertisements/view/details/mapAdToDetails";
import { PropertyOverview } from "../../../src/features/advertisements/view/page/PropertyOverview";
import { PreSaleViewContent } from "../../../src/features/advertisements/view/PreSaleViewContent";
import type { AdvertisementItem } from "../../../src/features/advertisements/api/advertisement.service";
import { render } from "../../render";

describe("property info badges (furnished, separate entrance, renovated)", () => {
  it("resolves furnished, separate_entrance, and renovated from snake_case, camelCase, and Persian labels", () => {
    const badges = buildPropertyInfoBadges([
      { label: "is_furnished", value: true },
      { label: "separateEntrance", value: 1 },
      { label: "بازسازی شده", value: "دارد" },
    ]);

    expect(badges.map((b) => b.label)).toEqual([
      "مبله با لوازم",
      "ورودی مجزا",
      "بازسازی شده",
    ]);
  });

  it("maps root-level separateEntrance, is_furnished, and is_renovated onto ViewAdDetails", () => {
    const ad = {
      id: 101,
      form_code: "sale-office",
      title: "دفتر اداری",
      area: 120,
      is_furnished: true,
      separateEntrance: true,
      is_renovated: true,
    } as unknown as AdvertisementItem;

    const details = mapAdToDetails(ad);
    expect(details.propertyInfoBadges?.map((b) => b.label)).toEqual([
      "مبله با لوازم",
      "ورودی مجزا",
      "بازسازی شده",
    ]);
  });

  it("renders badges on PropertyOverview and PreSaleViewContent", async () => {
    const ad = {
      id: 202,
      form_code: "sale-office",
      title: "دفتر",
      area: 100,
      furnished: true,
      separate_entrance: true,
      renovated: true,
    } as unknown as AdvertisementItem;

    const details = mapAdToDetails(ad);
    const overview = await render(<PropertyOverview adId="202" details={details} />);
    expect(overview.textContent).toContain("مبله با لوازم");
    expect(overview.textContent).toContain("ورودی مجزا");
    expect(overview.textContent).toContain("بازسازی شده");

    const presale = await render(
      <PreSaleViewContent adId="202" details={{ ...details, formCode: "presale-special" }} />,
    );
    expect(presale.textContent).toContain("مبله با لوازم");
  });
});
