import { act } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgencyTrialQuotaCard } from "../../src/features/crm/packages/components/AgencyTrialQuotaCard";
import { render } from "../render";

describe("CRM AgencyTrialQuotaCard", () => {
  it("renders Persian labels without English field keys and disables save until dirty", async () => {
    const onSave = vi.fn();
    const container = await render(
      <AgencyTrialQuotaCard
        initialData={{ ad_credit: 10, renew_credit: 5, special_credit: 2 }}
        isLoading={false}
        isSaving={false}
        onSave={onSave}
      />,
    );

    expect(container.textContent).toContain("اعتبار آگهی");
    expect(container.textContent).toContain("اعتبار بروزرسانی");
    expect(container.textContent).toContain("اعتبار ویژه");
    expect(container.textContent).not.toContain("ad_credit");
    expect(container.textContent).not.toContain("renew_credit");
    expect(container.textContent).not.toContain("special_credit");

    const saveBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("ذخیره سهمیه رایگان"),
    ) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
  });

  it("enables save after editing a value and submits updated payload", async () => {
    const onSave = vi.fn();
    const container = await render(
      <AgencyTrialQuotaCard
        initialData={{ ad_credit: 10, renew_credit: 5, special_credit: 2 }}
        isLoading={false}
        isSaving={false}
        onSave={onSave}
      />,
    );

    const inputs = Array.from(container.querySelectorAll("input[type='number']")) as HTMLInputElement[];
    expect(inputs).toHaveLength(3);

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(inputs[0], "15");
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    });

    const saveBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("ذخیره سهمیه رایگان"),
    ) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(false);

    await act(async () => {
      saveBtn.click();
    });

    expect(onSave).toHaveBeenCalledWith({
      ad_credit: 15,
      renew_credit: 5,
      special_credit: 2,
    });
  });
});
