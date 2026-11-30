import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { DetailsStep } from "../../../src/features/advertisements/create/steps/DetailsStep";
import { blankValues } from "../../../src/features/advertisements/create/constants/initialValues";
import { NewAdDesktopLayoutContext } from "../../../src/features/advertisements/create/NewAdLayoutContext";

vi.mock("react-dom", async (importOriginal) => ({
  ...await importOriginal<typeof import("react-dom")>(),
  createPortal: () => null,
}));

const form = vi.hoisted(() => ({ values: {}, setValue: vi.fn() }));
vi.mock("react-hook-form", async (importOriginal) => ({
  ...await importOriginal<typeof import("react-hook-form")>(),
  useFormContext: () => ({ watch: () => form.values, setValue: form.setValue }),
  useWatch: ({ name }: { name: keyof typeof blankValues }) => (form.values as typeof blankValues)[name],
}));
vi.mock("react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("react-router")>(),
  useNavigate: () => vi.fn(),
}));

test("preserves initial markup across listing modes, layouts, populated values and errors", () => {
  const results: string[] = [];
  for (const [transaction, category] of [
    ["sale", "apartment"], ["sale", "garden-villa"], ["sale", "land"],
    ["sale", "office"], ["rent", "apartment"], ["rent", "daily-apartment-suite"],
    ["rent", "daily-hotel-apartment"], ["rent", "daily-workspace"],
    ["project", "project-presale"], ["project", "project-partnership"],
    ["unknown", "factory-workshop"],
  ]) {
    for (const desktop of [false, true]) {
      for (const filled of [false, true]) {
        window.history.replaceState({}, "", `/new-ad/details?transaction=${transaction}&category=${category}`);
        form.values = { ...blankValues, ...(filled ? {
          price: "1,200,000", minPrice: "1,000", maxPrice: "2,000", loanEnabled: true,
          loanAmount: "100", loanInstallment: "10", exchangeEnabled: true,
          exchangeTargets: ["آپارتمان"], facilities: ["elevator", "parking"],
          elevatorCount: "۲", parkingCount: "3", renovated: true, unitsPerFloor: "2",
        } : {}) };
        const markup = renderToStaticMarkup(createElement(NewAdDesktopLayoutContext.Provider,
          { value: desktop }, createElement(DetailsStep, {
            label: "آپارتمان", onNext: () => {},
            errors: filled ? { price: "خطای قیمت", exchangeTargets: "خطای معاوضه", meterage: "خطای متراژ" } : {},
          })));
        results.push(`${transaction}/${category}/${desktop}/${filled}: ${createHash("sha256").update(markup).digest("hex")}`);
      }
    }
  }
  expect(results).toMatchInlineSnapshot(`
    [
      "sale/apartment/false/false: 742a3194437ffff431b03bce5f2d36aff23e41a06c55b7a343b70e926b8c8ede",
      "sale/apartment/false/true: bc524504d235acca13f308ccf25097871a68ae4e0b7ddbbeff24c4d7081b9873",
      "sale/apartment/true/false: 0b53b42bd99b637d99ab84119c08300d58af6f6f48c86e90b60b4155d4ca07d8",
      "sale/apartment/true/true: c1bdc48968f2dc34aa35ab9adc641e8bd70c7496b59e50f49f92c493d6b60c6a",
      "sale/garden-villa/false/false: 908ec46c284fee29f04e558fe3e5e7edc2c286730111b282487a56fc86c65889",
      "sale/garden-villa/false/true: c6b1eeb76c45a15e8622d787de84f4aeccd283c4ce12fb7ac8d49657a45da1f9",
      "sale/garden-villa/true/false: 8769e1f02f861febb449c1277a73ba7869382b11bda102859d0dc4dc10feb682",
      "sale/garden-villa/true/true: 4b9dc69bbd3060aa992c333023342263feedb50d72c04a55d1bc267dbbfffb60",
      "sale/land/false/false: 8e9e462dd64a6dac784a77fdb7819746de870880ecc8cc55ff8be6f6dc2b342c",
      "sale/land/false/true: b3079fdd3c2e2249cf1bfb7ff314d75cd780e7344721bba5db2b0dad8b4adc2c",
      "sale/land/true/false: 4cef4eed5e74da769e5e0d8ba3780a72b3f5fbb0f6ba4b8716cf801092b1466c",
      "sale/land/true/true: 303b9424bec979608c273484e71d82f1a10f7d4c0c34cabdfb724968ccdf3eee",
      "sale/office/false/false: 3ac75209926e00cde603b8e17e333565ce87a49ea38604200e25b1223aadc9e7",
      "sale/office/false/true: ec498357f83235c686107d439ed2ceaec9299410c3670334158ec827c359ec99",
      "sale/office/true/false: 60cda0843ab6896fe093810cbdf670fda967240e1f88ca4eac89135f038f794f",
      "sale/office/true/true: bc07aa068929862d498e2ba5a3e986c5773b04c068f9f495909c3ee998543d2d",
      "rent/apartment/false/false: 20969e58a67609aa4eb64b9f5a34c573f3a4393563a60b51bcbfee5eb4c35210",
      "rent/apartment/false/true: 56c5a1c371f60c35916b08a365f4f59bd575c2045f92da52364708eea98fb1fe",
      "rent/apartment/true/false: 3a68bab4f65eb8020a1c38a6a09d7a9f00d3a158744eb2dce3e5391764ef742e",
      "rent/apartment/true/true: 21f8912dca4ace3c7529b2216513cb2eed9849d6ec54348b704e493aeb082d68",
      "rent/daily-apartment-suite/false/false: f7877a716e3d27f3d060ddea31a99ae403fcefdc63d277dca8937375b834dbf5",
      "rent/daily-apartment-suite/false/true: 934cfb4595de856679c26fd5f6d9beeb8ee347def52d6597e0c7190e896c074d",
      "rent/daily-apartment-suite/true/false: e3d975fd5e3621eab11822202b8711f311d2b03d1fa277d3559b7462f33c9f83",
      "rent/daily-apartment-suite/true/true: 288103d68cd2e96f20d606413f058efd9ca0e4e9a77cbccc6b3a0e242a7f33f6",
      "rent/daily-hotel-apartment/false/false: bd9dbb251d7b4f2b17d9de87381666e5498081ac0a2422375fdd853e41249f82",
      "rent/daily-hotel-apartment/false/true: 7836bd70619f73c1a07275dd9da9b7132d7f9b6876c8c59d24092d31908434e7",
      "rent/daily-hotel-apartment/true/false: a1289ea0b811d7ddd4107931ad3bd0ae1e12693c417e2268b49fa7bca0e18bb1",
      "rent/daily-hotel-apartment/true/true: 3b0fb16612e67a915979c14930e02ff17ed7b618f35e8ca32356542fb390f4cf",
      "rent/daily-workspace/false/false: ee2ebcf327b8437de21bbe8c146585103dfc0bea4e4f0b5ae1a10034bd3790a1",
      "rent/daily-workspace/false/true: 6b2c1d7fd0a38142825679ae61288cbb6e5b1aeec0bb4e50aafd323506005115",
      "rent/daily-workspace/true/false: 67ffdb6fa76d9ab71d8589494ca606507d7a8fdafdd19099fcf45493b279d93f",
      "rent/daily-workspace/true/true: e356ded4686155a432f79c1eedd2baa7ef37e5c9cada27ce180b90dbf46fb1fb",
      "project/project-presale/false/false: e85ccb5be212182a08a4c9934c175fc9e46c71220d3f222e329be851c1c0b2a0",
      "project/project-presale/false/true: e4eb98a4df9b186a505f91e06b548a1341ea2d28bd4d5b443edac73cdc7acde5",
      "project/project-presale/true/false: 4a356043362e4b8043d4d4f0c273a8cc8638c73f6778fb35818f12fe80c75cfd",
      "project/project-presale/true/true: d83d180afdfba88dd01ba00eef19666d9a2c13e33079ef68a0b1f28fb3c80cdf",
      "project/project-partnership/false/false: dc487099322e8e72e277b3a00d3051c108d47bf821c5f8ed51c638cfb964d367",
      "project/project-partnership/false/true: dc487099322e8e72e277b3a00d3051c108d47bf821c5f8ed51c638cfb964d367",
      "project/project-partnership/true/false: b97358bbfea0af8b7fd56ef850b61319f8478fc6c143e014bffe507e1fb397a7",
      "project/project-partnership/true/true: b97358bbfea0af8b7fd56ef850b61319f8478fc6c143e014bffe507e1fb397a7",
      "unknown/factory-workshop/false/false: 6ef1d13443d173b4f7a9ee68bb1a772c9ec809896ff08144366943340e2454a2",
      "unknown/factory-workshop/false/true: 21d1d6bf6bb087514ac0d1f03573766814cc25bc298d3ae735ef196a7be6ffc2",
      "unknown/factory-workshop/true/false: 5f3e1e8f5f3680bb9612a2237d53e5c93e85aaf998edfbd050dfebc665617c35",
      "unknown/factory-workshop/true/true: 9c892dba6c68aa982e97acc9c2dd8aa4cc4c5fe2c0c4b27203d127ab15f24a90",
    ]
  `);
}, 60000);
