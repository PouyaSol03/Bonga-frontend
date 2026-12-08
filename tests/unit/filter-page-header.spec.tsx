import { describe, expect, it, vi } from "vitest";
import { FilterPageHeader } from "../../src/features/search/filters/FilterPageHeader";
import { render } from "../render";

describe("FilterPageHeader", () => {
  it("does not nest a <button> inside another <button> when category is selected", async () => {
    const container = await render(
      <FilterPageHeader
        backBasePath="/search"
        title="فیلترها"
        transaction="rent"
        category="apartment"
        openCategoryPicker={vi.fn()}
      />,
    );

    const nestedButtons = container.querySelectorAll("button button");
    expect(nestedButtons.length).toBe(0);
  });
});
