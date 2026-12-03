import { createHash } from "node:crypto";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AdCard, type AdCardData } from "../../../src/features/advertisements/components/AdCard";

const ad: AdCardData = {
  id: 42, title: "آپارتمان", agency: "آژانس", status: "فعال", imageCount: "۳",
  priceLabelPrimary: "", pricePrimary: "۱۰۰", priceLabelSecondary: "", priceSecondary: "۲۰۰",
  area: "۱۲۰", rooms: "۲", year: "۵", timeAndLocation: "تهران", imageClassName: "custom-image",
  imageUrl: "/image.jpg", badges: ["فوری"],
};

afterEach(() => window.history.replaceState(null, "", "/"));

describe("AdCard variants characterization", () => {
  test("preserves exact markup and ignored variant props", () => {
    const hashes = Object.fromEntries((["standard", "dashboard", "requestResult", "mapPreview", "carousel"] as const).flatMap((variant) =>
      [false, true].map((flags) => {
        const markup = renderToStaticMarkup(<MemoryRouter><AdCard
          ad={ad} variant={variant} className="custom-card" ariaLabel="custom-label"
          showAgency={flags} showBadges={flags} showImageCount={flags} showStatusBadge={flags}
          isSelected={flags} mapSliderCardId={42} imageLoading={flags ? "lazy" : "eager"}
          imageAction={<button>action</button>} imageMeta={<span>meta</span>} topBadge={<b>top</b>}
          mapPreviewImages={flags ? ["/one.jpg", "/two.jpg"] : []}
        /></MemoryRouter>);
        return [`${variant}/${flags}`, createHash("sha256").update(markup).digest("hex")];
      }),
    ));
    expect(hashes).toMatchInlineSnapshot(`
      {
        "carousel/false": "e63606e7f1f15c364c2d88d98918d6227387a7376da77e7a7208da05ddbc2894",
        "carousel/true": "c1d322268ca4e718d2598f0147d851b4d4fad63bd382e05f375c27e36aff3f80",
        "dashboard/false": "04f7e0c31197750af5be4dd0c128b66244d733fa87e32e13ceb33ab1c565504d",
        "dashboard/true": "5cbd453f6d6a2026cc0fff8fd92177a6e557b06656868ee31d7f2fd68e5f2838",
        "mapPreview/false": "c9d372ef52066c351fbee8df1f948b347992a14873c754790f640c2fc6c39562",
        "mapPreview/true": "6e89fe958844217ff5d2eebae0dcbd29ab799a565f2422365c7cdc094dd8e98f",
        "requestResult/false": "3e45440045e5933691c19ca1a6cb465af5d9ad38b9f62569d3477650363281d7",
        "requestResult/true": "7918a2ba1ed1f168f7e278b6e5ec58e212cd079c91c74357ef643fbc5e849b15",
        "standard/false": "4122e339217b62adb6ec66d6347e6ae6080508e8fd5a3f3158f9afbdcc2b52a0",
        "standard/true": "8f3756c2bf6e204e8b2377d43b60cac54b8ba88dd2eeba9107651f15143b98be",
      }
    `);
  });

  test("preserves status normalization, personal agency, and incomplete image suppression", () => {
    const hashes = Object.fromEntries([
      "رد شده", "در انتظار پرداخت", "rejected payment", "غیر‌فعال", "نیمه‌کاره", "draft", "incomplete", "-5",
      "pending", "accepted", "publish", "unknown", "-1", "-2", "-3", "0", "1", "2", "3", "تاييد شده",
    ].map((status) => {
      const markup = renderToStaticMarkup(<MemoryRouter><AdCard
        ad={{ ...ad, status, agency: " شخصی " }} showStatusBadge imageMeta={<span>meta</span>}
      /></MemoryRouter>);
      return [status, createHash("sha256").update(markup).digest("hex")];
    }));
    expect(hashes).toMatchInlineSnapshot(`
      {
        "-1": "1a37a2cab2d8ad45fff1f4e376b49f6775bacb17efb42eea4562bc5e98b3a446",
        "-2": "ae0c06c2d41ed6824a78f37934389f278d47ea730b68a1bb7684ecad89dba69a",
        "-3": "5337350a36ef0067bf85dc090309e6115044c24ddce6597062cf27b51875437e",
        "-5": "455bf53c6a0801714516fc788df76b9ba3a06f9ed737da7907ff6cd0837a42b5",
        "0": "e8d3c861c9289f252212be14e542c9a9b291b05e781815303665178fbb368196",
        "1": "f951dcca02becf49e523d84040dfa96c1557150c8c0dd02ef48d3cc4d8184e64",
        "2": "64c2a35e01167455f12312e17be4846fe465b7675b6bba58ca12d6e7321af9fe",
        "3": "58769b3b02ac1e845679e05c82c05ac109e211d0cd7be9e756e9dab215403fc9",
        "accepted": "bd5f468627fb83ae0a109fe8024115a5979dbaf5b283fc71a853dea22b1e5746",
        "draft": "41168d56aa415be34fb534da2b637a3c98d3604502a3eed07df34b63d20256e7",
        "incomplete": "528c5d4e0fb3b8e645202e85bd1aceffcfdcb96d68e2c40c7e781bc53055ef2d",
        "pending": "cb3b68fdc3c72e4e6d667549748ce80637a5ac77b31c0b518c05c069b2846ab5",
        "publish": "0f84f423933b4d211978810e755dbe7c9661ba6c81991e86c8431eb471df25bc",
        "rejected payment": "a0cedd4ef74f9f66d431d822ca7b7faaed6b738a0f00e0829c7d28e59c208cb7",
        "unknown": "f4e6a5591e77866c2f94bc4505b569cac24cefa1f12a0f421cdd4e572bb121fd",
        "تاييد شده": "fb893da0685f4e8816b3b0971cc6dd87ec0583d7a558741a7e60bb24b2f860bf",
        "در انتظار پرداخت": "6eb6c8b303a0ccf4148b0bcc5772877446631019dd299742421956cf937927d8",
        "رد شده": "9525706634aef06d9445582e863c5035b79d509b3cf070c7af88a06427af022e",
        "غیر‌فعال": "7a622886fc0b1865b06e35a6c5e83625f2fd6d48c347769672413d851b993c36",
        "نیمه‌کاره": "b36c02428009084e93982dc47a98a784aef1810a7130010e480e4cdcbfdfa9fe",
      }
    `);
  });

  test("preserves image fallbacks and custom status class", () => {
    const hashes = Object.fromEntries((["standard", "mapPreview"] as const).flatMap((variant) =>
      ["", "/image.jpg"].map((imageUrl) => {
        const markup = renderToStaticMarkup(<MemoryRouter><AdCard ad={{ ...ad, imageUrl, statusBadgeClassName: "custom-status" }} variant={variant} showStatusBadge /></MemoryRouter>);
        return [`${variant}/${imageUrl}`, createHash("sha256").update(markup).digest("hex")];
      }),
    ));
    expect(hashes).toMatchInlineSnapshot(`
      {
        "mapPreview/": "68028f682d1113ac70e7433ec868d95261479df9f7fbe53e6f7b4c2ba3bc5cf9",
        "mapPreview//image.jpg": "c5bcc3eee38ce2d2f467b48579a91af7b10ac0ed2fe1e07273630eb0524d1416",
        "standard/": "0632d272e2204d29ebe21b0874fc07edd0ab19ee6196d17778a8bf4643f277ef",
        "standard//image.jpg": "c4e86385daa1a998b0977bdcaea5e4b49780097f8f2a1c6d042f0ccc3f8c7c11",
      }
    `);
  });

  test.each([
    ["/ads/42", undefined, "/search?q=test", { from: "/search?q=test" }],
    ["/ads/42", null, "/search", null],
    ["/ads/42", { custom: 1 }, "/search", { custom: 1 }],
    ["/elsewhere", undefined, "/search", null],
    ["/ads/42", undefined, "/ads/42", null],
  ])("preserves navigation to %s with state %j from %s", async (to, state, from, expected) => {
    window.history.replaceState(null, "", from);
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    const router = createMemoryRouter([{ path: "*", element: <AdCard ad={ad} to={to} state={state} /> }]);
    try {
      await act(async () => root.render(<RouterProvider router={router} />));
      await act(async () => container.querySelector("a")!.click());
      expect(router.state.location.pathname).toBe(to);
      expect(router.state.location.state).toEqual(expected);
    } finally {
      await act(async () => root.unmount());
      router.dispose();
      container.remove();
    }
  });

  test("delete prevents navigation and image errors reveal placeholder", async () => {
    const onDelete = vi.fn();
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    const router = createMemoryRouter([{ path: "*", element: <AdCard ad={ad} onDeleteIncomplete={onDelete} /> }]);
    try {
      await act(async () => root.render(<RouterProvider router={router} />));
      expect(container.querySelector('[aria-label="۳ تصویر"]')).toBeNull();
      await act(async () => container.querySelector("button")!.click());
      expect(onDelete).toHaveBeenCalledOnce();
      expect(onDelete.mock.calls[0][0].defaultPrevented).toBe(true);
      expect(router.state.location.pathname).toBe("/");
      const image = container.querySelector("img")!;
      await act(async () => image.dispatchEvent(new Event("error")));
      expect(image.style.display).toBe("none");
    } finally {
      await act(async () => root.unmount());
      router.dispose();
      container.remove();
    }
  });
});
