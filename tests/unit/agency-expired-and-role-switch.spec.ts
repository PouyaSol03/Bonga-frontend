import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AuthSession,
  getActiveAuthRole,
  getStoredAuthSession,
  setStoredAuthSession,
} from "../../src/shared/auth/auth-storage";
import { apiV2 } from "../../src/shared/api/api";
import { rewriteBusinessUrlToPersonal } from "../../src/shared/api/apiV2Helpers";
import { REAL_ESTATE_MANAGER, USER } from "../../src/shared/constants/roles.constants";
import { syncStoredRolesFromProfile } from "../../src/features/account/api/account-profile-sync";
import {
  isAgencyAllowedWhileExpired,
  isAgencyPanelExpired,
  isAgencyRestrictedRouteWhenExpired,
} from "../../src/features/account/my-account/accountRolePredicates";
import { AccountRoleSwitcher } from "../../src/features/account/my-account/components/AccountRoleSwitcher";
import { render } from "../render";

const sampleSession: AuthSession = {
  accessToken: "token",
  accountType: USER,
  activeRole: USER,
  expiresAt: null,
  mobile: "09306724915",
  role: USER,
  roles: [
    { id: "1", name: "personal", slug: USER },
    { id: "33", name: "آژانس پرنده", slug: REAL_ESTATE_MANAGER },
  ],
  userId: "1",
};

const sampleExpiredAgencyProfile = {
  id: 1,
  mobile: "09306724915",
  pending_requests: { agency: false, consultant: false },
  agency_panel: { agency_id: 33, active: false, panel_expires_at: null, days_remaining: 0 },
  contexts: [
    { context: "personal", id: 1, name: "علی موسوی" },
    { context: "agency", id: 33, name: "آژانس پرنده" },
  ],
  accounts: [
    { context: "personal", id: 1, name: "علی موسوی" },
    { context: "agency", id: 33, name: "آژانس پرنده" },
  ],
  context: { context: "agency", id: 33, name: "آژانس پرنده" },
};

describe("Agency expired panel access and role switching", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("allows wallet, credit packages, payments, and restricted page when expired", () => {
    expect(isAgencyPanelExpired(sampleExpiredAgencyProfile, REAL_ESTATE_MANAGER)).toBe(true);
    expect(isAgencyPanelExpired(sampleExpiredAgencyProfile, USER)).toBe(false);

    for (const allowed of [
      "/account",
      "/account/panel-restricted",
      "/account/wallet",
      "/account/wallet/history",
      "/account/credit/panel",
      "/account/credit/packages",
      "/account/credit/history",
      "/account/dashboard/payments",
      "/account/dashboard/payments?tab=panel",
      "/dashboard/payments",
      "/payment/callback",
      "/checkout/1",
    ]) {
      expect(isAgencyAllowedWhileExpired(allowed)).toBe(true);
      expect(isAgencyRestrictedRouteWhenExpired(allowed)).toBe(false);
    }

    for (const restricted of [
      "/account/dashboard",
      "/account/dashboard/team",
      "/account/dashboard/agency",
      "/dashboard",
      "/new-ad/category",
      "/chat",
      "/account/manage-ads",
      "/account/requests",
      "/account/support",
      "/account/delete-user",
    ]) {
      expect(isAgencyRestrictedRouteWhenExpired(restricted)).toBe(true);
    }
  });

  it("rewrites only me/show 403 URLs to personal", () => {
    expect(rewriteBusinessUrlToPersonal("http://localhost/api/v2/agency/me/show")).toBe(
      "http://localhost/api/v2/personal/me/show",
    );
    expect(rewriteBusinessUrlToPersonal("http://localhost/api/v2/agency/packages")).toBeNull();
    expect(rewriteBusinessUrlToPersonal("http://localhost/api/v2/agency/ads")).toBeNull();
  });

  it("switches to agency role on click and preserves it with days_remaining 0", async () => {
    setStoredAuthSession(sampleSession);
    const container = await render(
      React.createElement(AccountRoleSwitcher, {
        authSession: getStoredAuthSession(),
        profile: sampleExpiredAgencyProfile,
      }),
    );

    const agencyButton = Array.from(container.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("آژانس"),
    );
    expect(agencyButton).toBeDefined();
    agencyButton!.click();

    expect(getActiveAuthRole(getStoredAuthSession())).toBe(REAL_ESTATE_MANAGER);

    syncStoredRolesFromProfile(sampleExpiredAgencyProfile, sampleExpiredAgencyProfile);
    expect(getActiveAuthRole(getStoredAuthSession())).toBe(REAL_ESTATE_MANAGER);
  });

  it("does not reset activeRole to user when apiV2 receives 403 on agency calls", async () => {
    setStoredAuthSession({ ...sampleSession, activeRole: REAL_ESTATE_MANAGER });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Forbidden" }), {
          status: 403,
          headers: { "content-type": "application/json" },
        }),
      );

    await expect(apiV2.get("packages").json()).rejects.toThrow();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    fetchSpy.mockClear();
    expect(getActiveAuthRole(getStoredAuthSession())).toBe(REAL_ESTATE_MANAGER);
  });

  it("falls back agency/me/show 403 to personal/me/show without resetting activeRole", async () => {
    setStoredAuthSession({ ...sampleSession, activeRole: REAL_ESTATE_MANAGER });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Forbidden" }), {
          status: 403,
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(sampleExpiredAgencyProfile), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    const data = await apiV2.get("agency/me/show").json<typeof sampleExpiredAgencyProfile>();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    fetchSpy.mockClear();
    expect(data.agency_panel?.days_remaining).toBe(0);
    expect(getActiveAuthRole(getStoredAuthSession())).toBe(REAL_ESTATE_MANAGER);
  });
});
