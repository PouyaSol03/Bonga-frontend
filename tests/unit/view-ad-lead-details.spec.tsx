import { act } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/features/advertisements/view/api/singleLeadApi", () => ({
  useSingleLeadDetailsQuery: () => ({ data: undefined }),
  useLeadActivitiesQuery: () => ({ data: undefined }),
  useUpdateLeadStageMutation: () => ({ mutate: vi.fn() }),
}));
import { ViewAdLeadCard, type ViewAdLeadItem } from "../../src/features/advertisements/view/components/ViewAdLeadCard";
import { ViewAdLeadProfileCard } from "../../src/features/advertisements/view/components/ViewAdLeadProfileCard";
import { ViewAdLeadStatusSection } from "../../src/features/advertisements/view/components/ViewAdLeadStatusSection";
import { ViewAdLeadDetailsPage } from "../../src/features/advertisements/view/components/ViewAdLeadDetailsPage";
import {
  formatFaTimeLabel,
  formatJalaliDateLabel,
  formatJalaliYmdDisplay,
} from "../../src/shared/lib/jalaliDateFormat";
import { render } from "../render";

describe("lead details & lead cards", () => {
  it("handles missing lead.name without throwing on slice", async () => {
    const brokenLead = {
      id: "8",
      name: undefined as unknown as string,
      phone: "09226724915",
      status: "جدید",
      date: "سه‌شنبه ۱۸ آذر",
      time: "۱۰:۵۹",
      chatCount: 0,
      callCount: 0,
    } satisfies ViewAdLeadItem;

    const card = await render(<ViewAdLeadCard lead={brokenLead} />);
    expect(card.textContent).toContain("جدید");

    const profile = await render(<ViewAdLeadProfileCard lead={brokenLead} />);
    expect(profile.textContent).toContain("جدید");
  });

  it("renders ViewAdLeadDetailsPage safely without route/mock lead and shows sticky call/chat bar", async () => {
    const container = await render(<ViewAdLeadDetailsPage adId="361" />);
    expect(container.textContent).toContain("جزئیات سرنخ");
    expect(container.textContent).toContain("تماس");
    expect(container.textContent).toContain("چت");

    const backControl = container.querySelector("a[href*='state-ad?tab=lead'], button[aria-label*='بازگشت']");
    expect(backControl).not.toBeNull();
  });

  it("starts with no chip selected for status جدید and reveals date/time card on قرار بازدید or پیگیری", async () => {
    const container = await render(<ViewAdLeadStatusSection initialStatus="جدید" />);
    expect(container.textContent).not.toContain("تاریخ و ساعت قرار بازدید");

    const visitChip = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("قرار بازدید"),
    );
    expect(visitChip).toBeDefined();

    await act(async () => {
      visitChip!.click();
    });
    expect(container.textContent).toContain("تاریخ و ساعت قرار بازدید");
  });

  it("calls onChatClick when provided on ViewAdLeadCard", async () => {
    const onChatClick = vi.fn();
    const lead: ViewAdLeadItem = {
      id: "8",
      name: "علی موسوی",
      phone: "09226724915",
      status: "پیگیری",
      date: "سه‌شنبه ۱۸ آذر",
      time: "۱۰:۵۹",
      chatCount: 1,
      callCount: 2,
    };
    const card = await render(<ViewAdLeadCard lead={lead} onChatClick={onChatClick} />);
    const chatBtn = card.querySelector('button[aria-label*="ارسال پیام"]');
    expect(chatBtn).not.toBeNull();
    await act(async () => {
      (chatBtn as HTMLButtonElement).click();
    });
    expect(onChatClick).toHaveBeenCalledWith(lead);
  });

  it("formats Jalali date/time labels cleanly", () => {
    expect(formatJalaliYmdDisplay("۱۴۰۴/۰۴/۳۱")).toContain("تیر");
    expect(formatJalaliDateLabel("2026-12-08T07:29:23.486Z")).not.toBe("");
    expect(formatFaTimeLabel("2026-12-08T07:29:23.486Z")).not.toBe("");
  });
});
