import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { TopBarNavigationLayout } from "../../../../shared/layout/TopBarNavigationLayout";
import { TopBar } from "../../../../shared/components/TopBar";
import { ThemeToggleRow } from "../../../../shared/components/ThemeToggle";
import { useMyAgencyProfileQuery, useMyProfileQuery } from "../../api/account.hooks";
import {
  getActiveAuthRole,
  setStoredManagerPermissions,
  type AuthSession,
} from "../../../../shared/auth/auth-storage";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
  REAL_ESTATE_MANAGER,
} from "../../../../shared/constants/roles.constants";
import { getBusinessAccountHeader } from "../accountHeaderHelpers";
import { isAgencyAllowedWhileExpired, isAgencyPanelExpired } from "../accountRolePredicates";
import { getBusinessAccountActions } from "../businessAccountActions";
import { useLogoutAccount } from "../useLogoutAccount";
import { AccountSection } from "./AccountSection";
import { AccountNotificationButton } from "./AccountNotificationButton";
import { AccountLogoutConfirmSheet } from "./AccountLogoutConfirmSheet";
import { BusinessAccountSkeleton } from "./AccountSkeletons";
import { AccountRoleSwitcher } from "./AccountRoleSwitcher";
import { AccountHeaderCard } from "./AccountHeaderCard";
import { PendingApprovalBanner } from "./PendingApprovalBanner";
import type { PendingBusinessView } from "../../MyAccountPage";

export function IndependentConsultantAccountPage({
  authSession,
  businessSuccessSheet,
  pendingView = null,
  onSelectPendingView,
}: {
  authSession: AuthSession | null;
  businessSuccessSheet?: ReactNode;
  pendingView?: PendingBusinessView;
  onSelectPendingView?: (view: PendingBusinessView) => void;
}) {
  const navigate = useNavigate();
  const activeRole = getActiveAuthRole(authSession);
  const effectiveRole =
    pendingView === "agency"
      ? REAL_ESTATE_MANAGER
      : pendingView === "consultant"
        ? INDEPENDENT_CONSULTANT
        : activeRole;
  const isManagerRole = activeRole === REAL_ESTATE_MANAGER || pendingView === "agency";
  const isConsultantRole = activeRole === REAL_ESTATE_CONSULTANT;
  const isIndependentRole =
    activeRole === INDEPENDENT_CONSULTANT || pendingView === "consultant";
  const { data: profile, isLoading: isProfileLoading } = useMyProfileQuery({
    enabled: Boolean(authSession),
  });
  const isPendingApproval = Boolean(
    pendingView !== null ||
      (isManagerRole && profile?.pending_requests?.agency) ||
      (isIndependentRole && profile?.pending_requests?.consultant),
  );
  const isPanelExpired = !isPendingApproval && isAgencyPanelExpired(profile, effectiveRole);
  const { data: agencyProfile, isLoading: isAgencyProfileLoading } = useMyAgencyProfileQuery({
    enabled:
      Boolean(authSession) &&
      (isManagerRole || isConsultantRole) &&
      !isPendingApproval &&
      !isPanelExpired,
  });
  const {
    closeLogoutConfirm,
    confirmLogout,
    isLoggingOut,
    isLogoutConfirmOpen,
    openLogoutConfirm,
  } = useLogoutAccount();

  useEffect(() => {
    if (!agencyProfile) return;
    const membership = agencyProfile.membership;
    if (membership && (membership.role === "manager" || membership.role_id === 2)) {
      setStoredManagerPermissions(membership.permissions);
    } else if (membership && (membership.role === "owner" || membership.role_id === 0)) {
      setStoredManagerPermissions(null);
    }
  }, [agencyProfile]);

  const consultantActions = getBusinessAccountActions(effectiveRole, agencyProfile);
  const displayedActions = isPendingApproval
    ? consultantActions.map((action) => ({
        ...action,
        to: undefined,
        onClick: () => navigate("/account/business-pending", { state: { title: action.label } }),
      }))
    : isPanelExpired
      ? consultantActions.map((action) =>
          isAgencyAllowedWhileExpired(action.to)
            ? action
            : {
                ...action,
                to: undefined,
                onClick: () => navigate("/account/panel-restricted"),
              },
        )
      : consultantActions;
  const businessHeader = getBusinessAccountHeader(effectiveRole, profile, agencyProfile);
  const isBusinessAccountLoading =
    Boolean(authSession) &&
    ((!isManagerRole && isProfileLoading) ||
      (isManagerRole && !isPendingApproval && !isPanelExpired && isAgencyProfileLoading));
  const accountOverlay = (
    <>
      {businessSuccessSheet}
      <AccountLogoutConfirmSheet
        isOpen={isLogoutConfirmOpen}
        isPending={isLoggingOut}
        onCancel={closeLogoutConfirm}
        onConfirm={confirmLogout}
      />
    </>
  );

  return (
    <TopBarNavigationLayout
      activeKey="account"
      contentClassName="flex flex-col gap-4 bg-surface-container"
      frameClassName="relative bg-surface-container text-on-surface [direction:rtl]"
      overlay={accountOverlay}
      topBar={<TopBar backTo="/home" startSlot={<AccountNotificationButton />} title="حساب من" />}
    >
      {isBusinessAccountLoading ? (
        <BusinessAccountSkeleton />
      ) : (
        <>
          <section className="bg-surface flex shrink-0 flex-col gap-3 px-4 pt-3 pb-3.5 [direction:rtl]" aria-label="وضعیت و نقش حساب">
            <AccountRoleSwitcher
              authSession={authSession}
              profile={profile}
              agencyProfile={agencyProfile}
              pendingView={pendingView}
              onSelectPendingView={onSelectPendingView}
            />
            {isPendingApproval ? <PendingApprovalBanner /> : null}
            <AccountHeaderCard
              avatarUrl={businessHeader.imageSrc}
              name={
                isManagerRole
                  ? agencyProfile?.name || profile?.context?.name || businessHeader.name
                  : profile?.context?.name || businessHeader.name
              }
              mobile={profile?.mobile ?? authSession?.mobile ?? ""}
            />
          </section>

          <AccountSection actions={displayedActions} className="pt-0.5" spacedDividers />
          <section className="bg-surface px-4 py-1">
            <ThemeToggleRow />
          </section>
          <AccountSection
            actions={[
              isPendingApproval
                ? {
                    icon: "trash",
                    label: "حذف کسب و کار",
                    tone: "danger",
                    onClick: () =>
                      navigate("/account/business-pending", {
                        state: { title: "حذف کسب و کار" },
                      }),
                  }
                : isPanelExpired
                  ? {
                      icon: "trash",
                      label: "حذف کسب و کار",
                      tone: "danger",
                      onClick: () => navigate("/account/panel-restricted"),
                    }
                  : { icon: "trash", label: "حذف کسب و کار", tone: "danger", to: "/account/delete-user" },
              {
                icon: "log_out",
                label: isLoggingOut ? "در حال خروج..." : "خروج از حساب کاربری",
                onClick: openLogoutConfirm,
              },
            ]}
          />
        </>
      )}
    </TopBarNavigationLayout>
  );
}
