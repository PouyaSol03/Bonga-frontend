import { REAL_ESTATE_MANAGER } from "../../../shared/constants/roles.constants";
import type { ProfileAccountItem, UserProfile } from "../api/account-profile.types";

export function isPersonalAccountItem(acc: ProfileAccountItem): boolean {
  return acc.context === "personal" || acc.role_slug === "user" || acc.type === "user";
}

export function isAgencyManagerAccountItem(acc: ProfileAccountItem): boolean {
  return (
    acc.context === "agency" ||
    acc.role_slug === "real_estate_manager" ||
    acc.type === "agency"
  );
}

export function isAgencyConsultantAccountItem(acc: ProfileAccountItem): boolean {
  return (
    acc.context === "agency-consultant" ||
    acc.role_slug === "real_estate_consultant" ||
    (acc.type === "agent" && Boolean(acc.agency_id || acc.agency))
  );
}

export function isIndependentConsultantAccountItem(acc: ProfileAccountItem): boolean {
  return (
    acc.context === "independent-consultant" ||
    acc.role_slug === "independent_consultant" ||
    (acc.type === "agent" && !acc.agency_id && !acc.agency)
  );
}

export function isBusinessAccountItem(acc: ProfileAccountItem): boolean {
  return (
    isAgencyManagerAccountItem(acc) ||
    isAgencyConsultantAccountItem(acc) ||
    isIndependentConsultantAccountItem(acc)
  );
}

export function isAgencyPanelExpired(
  profile: UserProfile | null | undefined,
  activeRole?: string | null,
): boolean {
  if (activeRole !== REAL_ESTATE_MANAGER && activeRole !== "agency") return false;
  const panel = profile?.agency_panel;
  if (!panel || typeof panel.days_remaining !== "number") return false;
  return panel.days_remaining <= 0;
}

export function isAgencyAllowedWhileExpired(path?: string): boolean {
  if (!path) return false;
  const pathname = path.split("?")[0] ?? path;
  return (
    pathname === "/account" ||
    pathname === "/account/panel-restricted" ||
    pathname.startsWith("/account/wallet") ||
    pathname.startsWith("/account/credit") ||
    pathname.startsWith("/account/dashboard/payments") ||
    pathname.startsWith("/dashboard/payments") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/checkout")
  );
}

export function isAgencyRestrictedRouteWhenExpired(path: string): boolean {
  const pathname = path.split("?")[0] ?? path;
  if (isAgencyAllowedWhileExpired(pathname)) return false;
  return (
    pathname === "/account/dashboard" ||
    pathname.startsWith("/account/dashboard/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/new-ad") ||
    pathname.startsWith("/chat") ||
    pathname.startsWith("/account/manage-ads") ||
    pathname.startsWith("/account/requests") ||
    pathname.startsWith("/account/support") ||
    pathname.startsWith("/account/delete-user")
  );
}
