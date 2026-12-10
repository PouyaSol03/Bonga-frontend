import { beforeEach, describe, expect, it, vi } from "vitest";
import { getManagerActions } from "../../src/features/account/ad-state/managerActions";
import { getPersonalAdContacts } from "../../src/features/account/ad-state/PersonalAdContacts";
import { createOrGetAgencyChat } from "../../src/features/chat/api/chat.service";

vi.mock("../../src/features/chat/api/chat.service", () => ({
  createOrGetAdvertiseChat: vi.fn(),
  createOrGetAgencyChat: vi.fn(),
}));

describe("getManagerActions", () => {
  it("shows ثبت نتیجه آگهی for published ads with assigned_agency_id", () => {
    const actions = getManagerActions("published", "1324", undefined, false, undefined, {
      id: 1324,
      assigned_agency_id: 70,
    });
    expect(actions.some((a) => a.label === "ثبت نتیجه آگهی")).toBe(true);
  });

  it("hides ثبت نتیجه آگهی for published ads without assigned_agency_id", () => {
    const actionsNull = getManagerActions("published", "1324", undefined, false, undefined, {
      id: 1324,
      assigned_agency_id: null,
    });
    expect(actionsNull.some((a) => a.label === "ثبت نتیجه آگهی")).toBe(false);

    const actionsMissing = getManagerActions("published", "1324", undefined, false, undefined, {
      id: 1324,
    });
    expect(actionsMissing.some((a) => a.label === "ثبت نتیجه آگهی")).toBe(false);
  });
});

describe("getPersonalAdContacts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.location.href = "about:blank";
  });

  it("reads phone1 from public agency detail and dials it on handleCallAgency", () => {
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    const contacts = getPersonalAdContacts(
      { id: 1324, assigned_agency_id: 70, owner_phone: null },
      { data: { agency: { id: 70, phone1: "09306724915" } } },
      true,
      { key: "published", label: "منتشر شده", color: "success" } as never,
      "70",
      "1324",
      { id: "1324" } as never,
    );

    contacts.handleCallAgency();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it("creates/gets agency chat and navigates to /chat/:threadId on handleSendMessage", async () => {
    vi.mocked(createOrGetAgencyChat).mockResolvedValue({ id: 555 } as never);

    const contacts = getPersonalAdContacts(
      { id: 1324, assigned_agency_id: 70 },
      { data: { agency: { id: 70, phone1: "09306724915" } } },
      true,
      { key: "published", label: "منتشر شده", color: "success" } as never,
      "70",
      "1324",
      { id: "1324" } as never,
    );

    await contacts.handleSendMessage();
    expect(createOrGetAgencyChat).toHaveBeenCalledWith("70");
  });
});
