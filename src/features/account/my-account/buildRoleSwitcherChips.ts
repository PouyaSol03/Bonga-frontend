import {
  getActiveAuthRole,
  getStoredAuthSession,
  setStoredActiveRole,
  type AuthSession,
} from "../../../shared/auth/auth-storage";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
  REAL_ESTATE_MANAGER,
  USER,
} from "../../../shared/constants/roles.constants";
import type { MyAgencyProfile, UserProfile } from "../api/account.service";
import type { PendingBusinessView } from "../MyAccountPage";
import {
  isAgencyConsultantAccountItem,
  isAgencyManagerAccountItem,
  isIndependentConsultantAccountItem,
} from "./accountRolePredicates";

export type RoleSwitcherChip = {
  key: "personal" | "independent" | "agency";
  label: string;
  isActive: boolean;
  onSelect: () => void;
};

export function buildRoleSwitcherChips({
  authSession,
  profile,
  agencyProfile,
  pendingView = null,
  onSelectPendingView,
}: {
  authSession: AuthSession;
  profile?: UserProfile;
  agencyProfile?: MyAgencyProfile;
  pendingView?: PendingBusinessView;
  onSelectPendingView?: (view: PendingBusinessView) => void;
}): RoleSwitcherChip[] {
  const activeRole = getActiveAuthRole(authSession) ?? USER;
  const isPersonalActive = (activeRole === USER || !activeRole) && pendingView === null;
  const isIndependentActive =
    activeRole === INDEPENDENT_CONSULTANT || pendingView === "consultant";
  const isAgencyActive =
    activeRole === REAL_ESTATE_CONSULTANT ||
    activeRole === REAL_ESTATE_MANAGER ||
    pendingView === "agency";

  const hasPendingAgency = Boolean(profile?.pending_requests?.agency);
  const hasPendingConsultant = Boolean(profile?.pending_requests?.consultant);

  const hasIndependent = Boolean(
    activeRole === INDEPENDENT_CONSULTANT ||
      hasPendingConsultant ||
      authSession.roles.some((r) => r.slug === INDEPENDENT_CONSULTANT) ||
      profile?.accounts?.some(isIndependentConsultantAccountItem),
  );

  const hasAgency = Boolean(
    activeRole === REAL_ESTATE_CONSULTANT ||
      activeRole === REAL_ESTATE_MANAGER ||
      hasPendingAgency ||
      authSession.roles.some(
        (r) => r.slug === REAL_ESTATE_CONSULTANT || r.slug === REAL_ESTATE_MANAGER,
      ) ||
      profile?.accounts?.some(
        (acc) => isAgencyManagerAccountItem(acc) || isAgencyConsultantAccountItem(acc),
      ) ||
      Boolean(
        profile?.agency_id &&
          (profile?.agency_status === "approved" ||
            profile?.agency_status === 1 ||
            profile?.agency_status === "1"),
      ) ||
      Boolean(agencyProfile?.id),
  );

  const chips: RoleSwitcherChip[] = [
    {
      key: "personal",
      label: "شخصی",
      isActive: isPersonalActive,
      onSelect: () => {
        onSelectPendingView?.(null);
        setStoredActiveRole(USER);
      },
    },
  ];

  if (hasIndependent) {
    const isPendingConsultantOnly =
      hasPendingConsultant && !profile?.accounts?.some(isIndependentConsultantAccountItem);

    chips.push({
      key: "independent",
      label: "مشاور مستقل",
      isActive: isIndependentActive,
      onSelect: () => {
        if (isPendingConsultantOnly && onSelectPendingView) {
          onSelectPendingView("consultant");
          return;
        }
        onSelectPendingView?.(null);
        setStoredActiveRole(INDEPENDENT_CONSULTANT);
      },
    });
  }

  if (hasAgency) {
    const isPendingAgencyOnly =
      hasPendingAgency &&
      !profile?.accounts?.some(
        (acc) => isAgencyManagerAccountItem(acc) || isAgencyConsultantAccountItem(acc),
      );

    const isManager =
      activeRole === REAL_ESTATE_MANAGER ||
      hasPendingAgency ||
      authSession.roles.some((r) => r.slug === REAL_ESTATE_MANAGER) ||
      profile?.accounts?.some(isAgencyManagerAccountItem) ||
      Boolean(agencyProfile?.id);

    chips.push({
      key: "agency",
      label: isManager ? "آژانس" : "مشاور آژانس",
      isActive: isAgencyActive,
      onSelect: () => {
        if (isPendingAgencyOnly && onSelectPendingView) {
          onSelectPendingView("agency");
          return;
        }
        onSelectPendingView?.(null);
        const session = getStoredAuthSession();
        const managerSelected =
          session?.roles.some((r) => r.slug === REAL_ESTATE_MANAGER) ||
          profile?.accounts?.some(isAgencyManagerAccountItem);
        setStoredActiveRole(managerSelected ? REAL_ESTATE_MANAGER : REAL_ESTATE_CONSULTANT);
      },
    });
  }

  return chips;
}
