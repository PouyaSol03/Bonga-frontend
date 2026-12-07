import { useEffect } from "react";
import type { NavigateFunction } from "react-router";
import { getActiveAuthRole, type AuthSession } from "../../shared/auth/auth-storage";
import { REAL_ESTATE_MANAGER } from "../../shared/constants/roles.constants";
import {
  isAgencyPanelExpired,
  isAgencyRestrictedRouteWhenExpired,
} from "../../features/account/my-account/accountRolePredicates";
import { useProfileStore } from "../../features/account/stores/useProfileStore";

export function useAgencyExpiredPanelGuard(
  authSession: AuthSession | null,
  canonicalPath: string,
  navigate: NavigateFunction,
) {
  const profile = useProfileStore((state) => state.profile);
  const activeRole = getActiveAuthRole(authSession);

  useEffect(() => {
    if (authSession && activeRole === REAL_ESTATE_MANAGER && !profile) {
      void useProfileStore.getState().fetchProfile();
    }
  }, [activeRole, authSession, profile]);

  useEffect(() => {
    if (
      authSession &&
      isAgencyPanelExpired(profile, activeRole) &&
      isAgencyRestrictedRouteWhenExpired(canonicalPath)
    ) {
      navigate("/account/panel-restricted", { replace: true });
    }
  }, [activeRole, authSession, canonicalPath, navigate, profile]);
}
