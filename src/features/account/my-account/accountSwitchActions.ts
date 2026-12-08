import { userBusinessActions } from "./actionConfigs";
import type { AccountAction } from "./types";
import { getProfileDisplayName, getAgencyDisplayName } from "./accountHeaderHelpers";
import {
  isAgencyConsultantAccountItem,
  isAgencyManagerAccountItem,
  isBusinessAccountItem,
  isIndependentConsultantAccountItem,
  isPersonalAccountItem,
} from "./accountRolePredicates";
import {
  getStoredAuthSession,
  setStoredAuthSession,
  type AuthSession,
  type ManagerPermissions,
} from "../../../shared/auth/auth-storage";
import {
  DASHBOARD_ROLES,
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
  REAL_ESTATE_MANAGER,
  USER,
} from "../../../shared/constants/roles.constants";
import type { MyAgencyProfile, UserProfile } from "../api/account.service";

function clearManagerPermissions() {
  const current = getStoredAuthSession();
  if (current?.managerPermissions) {
    setStoredAuthSession({ ...current, managerPermissions: undefined });
  }
}

export function getAccountSwitchActions(
  authSession: AuthSession | null,
  activeRole?: string | null,
  profile?: UserProfile,
  agencyProfile?: MyAgencyProfile,
): AccountAction[] {
  if (!authSession) return [];

  const actions: AccountAction[] = [];
  const profileName = getProfileDisplayName(profile) || "کاربر شناسا";
  const agencyName = getAgencyDisplayName(agencyProfile);

  if (Array.isArray(profile?.accounts) && profile.accounts.length > 0) {
    for (const acc of profile.accounts) {
      if (isPersonalAccountItem(acc)) {
        actions.push({
          activeRole: USER,
          icon: "user",
          label: acc.name || profileName,
          to: "/account",
          onClick: clearManagerPermissions,
        });
      } else if (isAgencyManagerAccountItem(acc)) {
        actions.push({
          activeRole: REAL_ESTATE_MANAGER,
          icon: "agency",
          label: acc.name || agencyName,
          to: "/account",
          onClick: clearManagerPermissions,
        });
      } else if (isAgencyConsultantAccountItem(acc)) {
        const agencyTitle = acc.agency?.name?.trim() || agencyProfile?.name?.trim() || agencyName;
        actions.push({
          activeRole: REAL_ESTATE_CONSULTANT,
          icon: "building",
          label: agencyTitle ? `مشاور آژانس ${agencyTitle}` : "مشاور آژانس",
          to: "/account",
          onClick: () => {
            const current = getStoredAuthSession();
            if (current) {
              setStoredAuthSession({
                ...current,
                activeRole: REAL_ESTATE_CONSULTANT,
                managerPermissions: (acc.permissions as ManagerPermissions) ?? undefined,
              });
            }
          },
        });
      } else if (isIndependentConsultantAccountItem(acc)) {
        actions.push({
          activeRole: INDEPENDENT_CONSULTANT,
          icon: "user",
          label: "مشاور مستقل",
          to: "/account",
          onClick: clearManagerPermissions,
        });
      }
    }

    return actions.filter((action) => action.activeRole !== activeRole);
  }

  if (authSession.roles.some((role) => role.slug === USER)) {
    actions.push({ activeRole: USER, icon: "user", label: profileName, to: "/account" });
  }
  if (authSession.roles.some((role) => role.slug === REAL_ESTATE_MANAGER)) {
    actions.push({ activeRole: REAL_ESTATE_MANAGER, icon: "agency", label: agencyName, to: "/account" });
  }
  if (authSession.roles.some((role) => role.slug === REAL_ESTATE_CONSULTANT)) {
    actions.push({
      activeRole: REAL_ESTATE_CONSULTANT,
      icon: "building",
      label: agencyProfile?.name?.trim() ? `مشاور آژانس ${agencyName}` : "مشاور آژانس",
      to: "/account",
    });
  }
  if (authSession.roles.some((role) => role.slug === INDEPENDENT_CONSULTANT)) {
    actions.push({ activeRole: INDEPENDENT_CONSULTANT, icon: "user", label: "مشاور مستقل", to: "/account" });
  }

  return actions.filter((action) => action.activeRole !== activeRole);
}

export function getCreatedBusinessActions(
  authSession: AuthSession | null,
  profile?: UserProfile,
  agencyProfile?: MyAgencyProfile,
  _activeRole?: string | null,
) {
  if (!authSession) return userBusinessActions;

  const isAgencyPending = Boolean(
    profile?.agency_id &&
      (profile?.agency_status === 0 ||
        profile?.agency_status === "0" ||
        String(profile?.agency_status).toLowerCase() === "wait"),
  );

  if (isAgencyPending) {
    return [
      {
        badge: "در انتظار",
        disabled: true,
        icon: "info" as const,
        label: "در انتظار ادمین برای تایید کسب و کار شما",
        tone: "warning" as const,
      },
    ];
  }

  const agencyStatus = String(profile?.agency_status ?? "").toLowerCase();
  const isAgencyRejected = agencyStatus === "reject" || agencyStatus === "rejected";
  const hasAccountsList = Array.isArray(profile?.accounts);
  const hasPendingRequest = Boolean(
    profile?.pending_requests?.agency || profile?.pending_requests?.consultant,
  );

  const hasBusiness =
    hasPendingRequest ||
    (!isAgencyRejected && Boolean(profile?.agency_id)) ||
    Boolean(agencyProfile?.id) ||
    (hasAccountsList
      ? profile.accounts!.some(isBusinessAccountItem)
      : authSession.roles.some((r) => (DASHBOARD_ROLES as readonly string[]).includes(r.slug)));

  return hasBusiness ? [] : userBusinessActions;
}
