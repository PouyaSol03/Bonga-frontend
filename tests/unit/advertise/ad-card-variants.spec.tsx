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
        "carousel/true": "9d2256992159664c6590d518a711a4f481ca55a8c29d5c15bf7337524764e0aa",
        "dashboard/false": "04f7e0c31197750af5be4dd0c128b66244d733fa87e32e13ceb33ab1c565504d",
        "dashboard/true": "36307ec065afda88209696a941e779f4a78227e491ce47525ac51331f22099fd",
        "mapPreview/false": "c9d372ef52066c351fbee8df1f948b347992a14873c754790f640c2fc6c39562",
        "mapPreview/true": "6e89fe958844217ff5d2eebae0dcbd29ab799a565f2422365c7cdc094dd8e98f",
        "requestResult/false": "3e45440045e5933691c19ca1a6cb465af5d9ad38b9f62569d3477650363281d7",
        "requestResult/true": "7918a2ba1ed1f168f7e278b6e5ec58e212cd079c91c74357ef643fbc5e849b15",
        "standard/false": "4122e339217b62adb6ec66d6347e6ae6080508e8fd5a3f3158f9afbdcc2b52a0",
        "standard/true": "83eeac80d8118ed773ae922e6bf3ba9312554de8567b328096650b1f7bed0f71",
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
        "-1": "9f4419a22224273b3c54cf43614cd3bb273338ee18389eae2f71e1d5ac5cc242",
        "-2": "763fc1947fb8d84dc3377408c72a22c4b59be0691e9176fb918be2bbc22d8cb8",
        "-3": "82904aae163a6eb4d65284f03420023ebecde0423c8ec619eceaa71e0ee75ea9",
        "-5": "455bf53c6a0801714516fc788df76b9ba3a06f9ed737da7907ff6cd0837a42b5",
        "0": "62b20a1d1abce3ec99c92a9dd240ac70815c371926b4bc4731029a96b5335dd8",
        "1": "ef0bb596da2e2695c76b5fc1008009d24176c7f407c93dba8806b83263d7ffea",
        "2": "50f9be3f6a573fbae128555cdd4a521b46c6877bff41b1270b2820f71b129907",
        "3": "617fb74949a7f0fa1391d1cf03cc299c2179d88153694125df8a4ddd20508e57",
        "accepted": "27d8cd9be8c538bcf1a675fce3090adff9ebb75e09abf13bdf9fcb3949f31fe4",
        "draft": "41168d56aa415be34fb534da2b637a3c98d3604502a3eed07df34b63d20256e7",
        "incomplete": "528c5d4e0fb3b8e645202e85bd1aceffcfdcb96d68e2c40c7e781bc53055ef2d",
        "pending": "97da01c8f787c47356f847ececc02016d4638eb9e532d0af5f33ac4d55c2a153",
        "publish": "72c66a8339e767dc55f94cfe0de012291620ac5b82f984ccfa2aabf452195cb5",
        "rejected payment": "9245f601611b0e50674ae9a1a1f5dc2045d865902416ee93f501cd3b2e7ddf09",
        "unknown": "8a151d84ba54d946a73e6c34f80f9dfdc66be77f8b24440bb2728bb9029ef445",
        "تاييد شده": "29c2791bd25c491201189dfcc76890933e7eda61a4f0504677ea79ee5be2f4bb",
        "در انتظار پرداخت": "3019684ef08e904d1f8afc7e65a7b4584062653d51793726b589f64a6d7544db",
        "رد شده": "096a8c751a65c47849bfd83b6e8d44dc01646d60683ee89a60249c1b3d8684fe",
        "غیر‌فعال": "d73c98f60924d845ccdf204e2546d4066e3b8271432d047b98ee1a4fdcb31192",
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
        "standard/": "75200e7600bdea2463467bd17e2221e6ff93bf9b6e7dc4d2c55525750f53cbae",
        "standard//image.jpg": "19564b0c7ce6fe30d2c3dda99f369ab91d8205eef978758a481518decfae5b2f",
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
