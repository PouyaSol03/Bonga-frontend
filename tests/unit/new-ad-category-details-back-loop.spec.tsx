import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router";
import { NewAdFlowHeader } from "../../src/features/advertisements/create/components/NewAdFlowHeader";

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function AgencyPage() {
  const navigate = useNavigate();
  return (
    <div>
      <LocationDisplay />
      <button type="button" onClick={() => navigate("/new-ad/category?context=personal")}>
        ثبت آگهی رایگان
      </button>
    </div>
  );
}

function CategoryPage() {
  const navigate = useNavigate();
  return (
    <div>
      <LocationDisplay />
      <button type="button" onClick={() => navigate(-1)}>
        back-category
      </button>
      <button type="button" onClick={() => navigate("/new-ad/details?context=personal")}>
        next-details
      </button>
    </div>
  );
}

function DetailsPage() {
  const navigate = useNavigate();
  return (
    <div>
      <LocationDisplay />
      <NewAdFlowHeader
        isCrmEditMode={false}
        isEditMode={false}
        isLocationOnlyReturn={false}
        onBack={() => navigate(-1)}
        step="details"
        title="ثبت آگهی"
      />
    </div>
  );
}

describe("new-ad category/details back navigation", () => {
  it("returns from details -> category -> agency without looping", () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        <MemoryRouter initialEntries={["/agencies/70"]}>
          <Routes>
            <Route path="/agencies/:id" element={<AgencyPage />} />
            <Route path="/new-ad/category" element={<CategoryPage />} />
            <Route path="/new-ad/details" element={<DetailsPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    const getLocation = () =>
      container.querySelector('[data-testid="location"]')?.textContent ?? "";
    const clickButton = (text: string) => {
      const btn = Array.from(container.querySelectorAll("button")).find((el) =>
        el.textContent?.includes(text) || el.getAttribute("aria-label") === text,
      );
      expect(btn).toBeTruthy();
      act(() => {
        btn!.click();
      });
    };

    expect(getLocation()).toBe("/agencies/70");

    clickButton("ثبت آگهی رایگان");
    expect(getLocation()).toBe("/new-ad/category");

    clickButton("next-details");
    expect(getLocation()).toBe("/new-ad/details");

    clickButton("بازگشت");
    expect(getLocation()).toBe("/new-ad/category");

    clickButton("back-category");
    expect(getLocation()).toBe("/agencies/70");

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
