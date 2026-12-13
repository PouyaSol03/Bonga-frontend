import { describe, expect, it } from "vitest";
import { AgencyInfoTab } from "../../src/features/dashboard/agency-preview/components/AgencyInfoTab";
import { render } from "../render";

describe("AgencyInfoTab - درباره section visibility", () => {
  it("renders the درباره section for agency pages", async () => {
    const container = await render(
      <AgencyInfoTab
        aboutUs="این یک متن درباره آژانس نمونه است."
        activityAreas={["منطقه ۱", "منطقه ۲"]}
        agencyName="آژانس برتر"
        workingHours="۸ الی ۱۷"
      />,
      "agency-info-tab-agency",
    );

    expect(container.textContent).toContain("درباره آژانس برتر");
    expect(container.textContent).toContain("این یک متن درباره آژانس نمونه است.");
    expect(container.textContent).toContain("محدوده فعالیت");
    expect(container.textContent).toContain("ساعات کاری");
  });

  it("does not render the درباره section for consultant pages", async () => {
    const container = await render(
      <AgencyInfoTab
        aboutUs="این یک متن درباره مشاور نمونه است."
        activityAreas={["منطقه ۱", "منطقه ۲"]}
        agencyName="مشاور نمونه"
        entityLabel="مشاور"
        isAgent
        workingHours="۸ الی ۱۷"
      />,
      "agency-info-tab-agent",
    );

    expect(container.textContent).not.toContain("درباره");
    expect(container.textContent).not.toContain("درباره مشاور نمونه");
    expect(container.textContent).not.toContain("این یک متن درباره مشاور نمونه است.");
    expect(container.textContent).toContain("محدوده فعالیت");
    expect(container.textContent).toContain("ساعات کاری");
  });
});
