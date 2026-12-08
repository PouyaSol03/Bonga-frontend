import { apiV2 } from "../../../shared/api/api";
import { getStoredAuthSession } from "../../../shared/auth/auth-storage";
import {
  isAgencyManagerAccountItem,
  isIndependentConsultantAccountItem,
} from "../my-account/accountRolePredicates";
import { syncStoredRolesFromProfile } from "./account-profile-sync";
import type {
  ProfileAccountItem,
  UserProfile,
  UserProfileV2Response,
} from "./account-profile.types";

let cachedPendingRequests: UserProfile["pending_requests"] = null;
let cachedContexts: ProfileAccountItem[] = [];

function getContextMeShowEndpoint(role?: string | null): string {
  const session = getStoredAuthSession();
  const activeRole = role ?? session?.activeRole ?? session?.role;
  switch (activeRole) {
    case "real_estate_consultant":
    case "agency-consultant":
      return "agency-consultant/me/show";
    case "real_estate_manager":
    case "agency":
      if (cachedPendingRequests?.agency && !cachedContexts.some(isAgencyManagerAccountItem)) {
        return "personal/me/show";
      }
      return "agency/me/show";
    case "independent_consultant":
    case "independent-consultant":
      if (
        cachedPendingRequests?.consultant &&
        !cachedContexts.some(isIndependentConsultantAccountItem)
      ) {
        return "personal/me/show";
      }
      return "independent-consultant/me/show";
    case "super-admin":
    case "superadmin":
      return "superadmin/me/show";
    case "user":
    case "personal":
    default:
      return "personal/me/show";
  }
}

export async function getMyProfile(): Promise<UserProfile> {
  const endpoint = getContextMeShowEndpoint();
  const response = await apiV2.get(endpoint).json<UserProfileV2Response | UserProfile>();
  const record = response as Record<string, unknown>;

  const profile: UserProfile =
    record.user && typeof record.user === "object"
      ? { ...(record.user as UserProfile) }
      : record.data && typeof record.data === "object"
        ? { ...(record.data as UserProfile) }
        : { ...(response as UserProfile) };

  const rawAccounts =
    record.accounts ?? record.contexts ?? (record.context ? [record.context] : undefined);
  if (Array.isArray(rawAccounts)) {
    profile.accounts = rawAccounts as ProfileAccountItem[];
    cachedContexts = profile.accounts;
  }
  if (Array.isArray(record.contexts)) {
    profile.contexts = record.contexts;
  }
  if (record.context && typeof record.context === "object" && "context" in record.context) {
    profile.context = record.context as typeof profile.context;
  }
  if (record.pending_requests && typeof record.pending_requests === "object") {
    profile.pending_requests = record.pending_requests as UserProfile["pending_requests"];
    cachedPendingRequests = profile.pending_requests;
  }
  if (record.agency_panel && typeof record.agency_panel === "object") {
    profile.agency_panel = record.agency_panel as UserProfile["agency_panel"];
  } else if ("agency_panel" in record) {
    profile.agency_panel = null;
  }

  if (!profile.full_name) {
    const fullName = [profile.name, profile.family].filter(Boolean).join(" ");
    if (fullName) {
      profile.full_name = fullName;
    }
  }

  syncStoredRolesFromProfile(response, profile);
  return profile;
}
