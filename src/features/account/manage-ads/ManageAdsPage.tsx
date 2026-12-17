import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import { REAL_ESTATE_MANAGER } from "../../../shared/constants/roles.constants";
import { BusinessAdManagementView } from "./BusinessAdManagementView";
import { PersonalMyAdsView } from "./PersonalMyAdsView";

export function ManageAdsPage() {
  const activeRole = useActiveAuthRole();
  const isBusinessUser = activeRole === REAL_ESTATE_MANAGER;

  return isBusinessUser ? <BusinessAdManagementView /> : <PersonalMyAdsView />;
}
