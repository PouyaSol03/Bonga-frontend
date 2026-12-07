import {
  authRoleSlugs,
  getStoredAuthSession,
  setStoredAuthSession,
  type AuthRole,
  type AuthRoleSlug,
} from "../../../shared/auth/auth-storage";
import {
  isAgencyConsultantAccountItem,
  isAgencyManagerAccountItem,
  isIndependentConsultantAccountItem,
  isPersonalAccountItem,
} from "../my-account/accountRolePredicates";
import type { ProfileAccountItem, UserProfile } from "./account-profile.types";

function normalizeProfileRoleSlug(value: unknown): AuthRoleSlug | null {
  if (typeof value !== "string") return null;

  const normalized = value.trim().toLowerCase().replace(/_/g, "-");
  if (
    normalized === "superadmin" ||
    normalized === "super admin" ||
    normalized === "super-admin" ||
    normalized === "crm-admin"
  ) {
    return "super-admin";
  }
  if (normalized === "support" || normalized === "crm-support") return "crm_support";
  if (normalized === "crm-ad-manager" || normalized === "crm-advertise") return "crm_advertise_manager";
  if (normalized === "crm-finance") return "crm_finance_manager";

  const slug = value.trim().toLowerCase().replace(/-/g, "_") as AuthRoleSlug;
  return authRoleSlugs.includes(slug) ? slug : null;
}

function resolveAccountSlug(acc: ProfileAccountItem): AuthRoleSlug | null {
  if (isPersonalAccountItem(acc)) return "user";
  if (isAgencyManagerAccountItem(acc)) return "real_estate_manager";
  if (isAgencyConsultantAccountItem(acc)) return "real_estate_consultant";
  if (isIndependentConsultantAccountItem(acc)) return "independent_consultant";
  if (acc.context === "superadmin" || acc.role_slug === "superadmin" || acc.type === "superadmin") {
    return "super-admin";
  }
  return normalizeProfileRoleSlug(acc.role_slug ?? acc.context ?? acc.type);
}

export function syncStoredRolesFromProfile(response: unknown, profile: UserProfile): void {
  const session = getStoredAuthSession();
  if (!session) return;

  const responseRecord = response as Record<string, unknown>;
  const responseUser = responseRecord.user as Record<string, unknown> | undefined;
  const responseData = responseRecord.data as Record<string, unknown> | undefined;

  const rolesFromAccounts: AuthRole[] = [];
  const accountsToScan = profile.accounts ?? profile.contexts;
  if (Array.isArray(accountsToScan)) {
    accountsToScan.forEach((item, index) => {
      const acc = item as ProfileAccountItem;
      const slug = resolveAccountSlug(acc);
      if (slug && !rolesFromAccounts.some((r) => r.slug === slug)) {
        rolesFromAccounts.push({
          id: String(acc.id ?? acc._id ?? index + 1),
          name: acc.name || slug,
          slug,
        });
      }
    });
  }

  const roleArrays = [
    responseRecord.roles,
    responseRecord.role_slugs,
    responseUser?.roles,
    responseUser?.role_slugs,
    responseData?.roles,
    responseData?.role_slugs,
    profile.roles,
    profile.role_slugs,
  ].filter(Array.isArray) as unknown[][];

  const roles: AuthRole[] = [...rolesFromAccounts];

  for (const rawRoles of roleArrays) {
    rawRoles
      .map((role, index): AuthRole | null => {
        const record = role && typeof role === "object" ? (role as Record<string, unknown>) : null;
        const slug = normalizeProfileRoleSlug(
          typeof role === "string" ? role : (record?.slug ?? record?.name),
        );
        if (!slug) return null;
        return {
          id: String(record?.id ?? record?._id ?? index + 1),
          name: String(record?.name ?? slug),
          slug,
        };
      })
      .filter((role): role is AuthRole => role !== null)
      .forEach((role) => {
        if (!roles.some((r) => r.slug === role.slug)) roles.push(role);
      });
  }

  if (!roles.length) return;

  const activeRole: AuthRoleSlug = roles.some((role) => role.slug === session.activeRole)
    ? (session.activeRole as AuthRoleSlug)
    : (roles.find((role) => role.slug === "user")?.slug ?? roles[0]!.slug);

  const consultantContext = Array.isArray(accountsToScan)
    ? (accountsToScan.find((item) => isAgencyConsultantAccountItem(item as ProfileAccountItem)) as
        | ProfileAccountItem
        | undefined)
    : undefined;

  const selectedContext =
    activeRole === "real_estate_manager"
      ? (accountsToScan?.find((item) => (item as ProfileAccountItem).context === "agency") as
          | ProfileAccountItem
          | undefined)
    : consultantContext;
  const managerPermissions = ["real_estate_consultant", "real_estate_manager"].includes(activeRole)
    ? selectedContext?.permissions
    : undefined;

  const nextContextIdentity = String(selectedContext?.agency?.id ?? selectedContext?.id ?? "");
  const nextContextPermissions = Object.fromEntries(
    (accountsToScan ?? []).map((item) => {
      const acc = item as ProfileAccountItem;
      const role =
        acc.context === "agency"
          ? "real_estate_manager"
          : acc.context === "agency-consultant"
            ? "real_estate_consultant"
            : "user";
      return [role, acc.permissions];
    }),
  );

  const isSameRoles =
    Array.isArray(session.roles) &&
    session.roles.length === roles.length &&
    session.roles.every((r, idx) => r.slug === roles[idx]?.slug && r.name === roles[idx]?.name);

  const isUnchanged =
    session.activeRole === activeRole &&
    session.role === activeRole &&
    session.accountType === activeRole &&
    isSameRoles &&
    session.contextIdentity === nextContextIdentity &&
    JSON.stringify(session.managerPermissions) === JSON.stringify(managerPermissions) &&
    JSON.stringify(session.contextPermissions) === JSON.stringify(nextContextPermissions);

  if (isUnchanged) return;

  setStoredAuthSession({
    ...session,
    activeRole,
    accountType: activeRole,
    role: activeRole,
    roles,
    managerPermissions,
    contextIdentity: nextContextIdentity,
    contextPermissions: nextContextPermissions,
  });
}
