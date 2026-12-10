export type AuthRoleSlug =
  | "user"
  | "real_estate_manager"
  | "real_estate_consultant"
  | "independent_consultant"
  | "super-admin"
  | "crm_advertise_manager"
  | "crm_finance_manager"
  | "crm_support";

export type AuthRole = {
  id: string;
  name: string;
  slug: AuthRoleSlug;
};

export const authRoleSlugs: AuthRoleSlug[] = [
  "user",
  "real_estate_manager",
  "real_estate_consultant",
  "independent_consultant",
  "super-admin",
  "crm_advertise_manager",
  "crm_finance_manager",
  "crm_support",
];

export function normalizeAuthRoleSlug(value: unknown): AuthRoleSlug {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (
    normalized === "superadmin" ||
    normalized === "super admin" ||
    normalized === "super-admin" ||
    normalized === "super_admin" ||
    normalized === "crm-admin" ||
    normalized === "crm_admin"
  ) {
    return "super-admin";
  }

  if (
    normalized === "agency-consultant" ||
    normalized === "agency_consultant" ||
    normalized === "real_estate_consultant" ||
    normalized === "consultant" ||
    normalized === "agent"
  ) {
    return "real_estate_consultant";
  }

  if (normalized === "agency" || normalized === "real_estate_manager" || normalized === "manager") {
    return "real_estate_manager";
  }

  if (normalized === "independent-consultant" || normalized === "independent_consultant") {
    return "independent_consultant";
  }

  if (normalized === "support" || normalized === "crm_support" || normalized === "crm-support") {
    return "crm_support";
  }

  if (
    normalized === "crm_ad_manager" ||
    normalized === "crm-ad-manager" ||
    normalized === "crm_advertise" ||
    normalized === "crm-advertise"
  ) {
    return "crm_advertise_manager";
  }

  if (normalized === "crm_finance" || normalized === "crm-finance") {
    return "crm_finance_manager";
  }

  const underscored = normalized.replace(/-/g, "_");

  if (authRoleSlugs.includes(underscored as AuthRoleSlug)) {
    return underscored as AuthRoleSlug;
  }

  return "user";
}

export type ManagerPermissions = {
  ad_management?: boolean;
  manage_advertises?: boolean;
  manage_consultants?: boolean;
  manage_credits?: boolean;
  manage_requests?: boolean;
  support?: boolean;
};

export type AuthSession = {
  contextIdentity?: string;
  contextPermissions?: Partial<Record<AuthRoleSlug, ManagerPermissions>>;
  accessToken: string;
  accountType: string;
  activeRole?: AuthRoleSlug;
  expiresAt: number | null;
  mobile: string;
  role: AuthRoleSlug;
  roles: AuthRole[];
  userId?: string;
  managerPermissions?: ManagerPermissions;
};

const authSessionKey = "bonga-auth-session";
const authSessionChangedEvent = "bonga-auth-session-changed";
const pendingMobileKey = "bonga-pending-mobile";
const otpResendAtKey = "bonga-otp-resend-at";
const loginRedirectPathKey = "bonga-login-redirect-path";

const otpResendCooldownMilliseconds = 60_000;
export const authSessionChangedEventName = authSessionChangedEvent;

export function setStoredAuthSession(session: AuthSession) {
  const role = normalizeAuthRoleSlug(session.role);
  const activeRole = normalizeAuthRoleSlug(session.activeRole ?? role);
  const roles = ((Array.isArray(session.roles) ? session.roles : []) as AuthRole[])
    .map((item, index): AuthRole => ({
      id: String(item.id ?? index + 1),
      name: item.name || normalizeAuthRoleSlug(item.slug),
      slug: normalizeAuthRoleSlug(item.slug),
    }))
    .filter(
      (item, index, items) =>
        items.findIndex((candidate) => candidate.slug === item.slug) === index,
    );

  if (!roles.some((item) => item.slug === activeRole)) {
    roles.push({ id: activeRole, name: activeRole, slug: activeRole });
  }

  const normalizedSession: AuthSession = {
    accessToken: session.accessToken ?? "",
    accountType: String(session.accountType ?? role),
    activeRole,
    expiresAt: typeof session.expiresAt === "number" ? session.expiresAt : null,
    mobile: String(session.mobile ?? ""),
    role,
    roles,
    userId: session.userId ? String(session.userId) : undefined,
    managerPermissions: session.managerPermissions,
    contextIdentity: session.contextIdentity,
    contextPermissions: session.contextPermissions,
  };

  window.localStorage.setItem(authSessionKey, JSON.stringify(normalizedSession));
  window.dispatchEvent(new CustomEvent(authSessionChangedEvent));
}

export function setStoredManagerPermissions(permissions?: ManagerPermissions | null) {
  const session = getStoredAuthSession();
  if (!session) return;

  const nextSession: AuthSession = {
    ...session,
    managerPermissions: permissions ?? undefined,
  };

  window.localStorage.setItem(authSessionKey, JSON.stringify(nextSession));
  window.dispatchEvent(new CustomEvent(authSessionChangedEvent));
}

export function getStoredAuthSession() {
  const value = window.localStorage.getItem(authSessionKey);

  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as AuthSession;

    if (parsed.expiresAt !== null && parsed.expiresAt <= Date.now()) {
      clearStoredAuthSession();
      return null;
    }

    if (
      !parsed.accessToken ||
      typeof parsed.accessToken !== "string" ||
      !parsed.accessToken.trim()
    ) {
      clearStoredAuthSession();
      return null;
    }

    const role = normalizeAuthRoleSlug(parsed.role);
    const activeRole = normalizeAuthRoleSlug(parsed.activeRole ?? role);
    const roles = (Array.isArray(parsed.roles) ? parsed.roles : [])
      .map((item, index): AuthRole | null => {
        if (typeof item === "string") {
          const slug = normalizeAuthRoleSlug(item);
          return { id: String(index + 1), name: slug, slug };
        }

        if (!item || typeof item !== "object") return null;

        const slug = normalizeAuthRoleSlug(item.slug ?? item.name);
        return {
          id: String(item.id ?? index + 1),
          name: item.name || slug,
          slug,
        };
      })
      .filter((item): item is AuthRole => item !== null)
      .filter(
        (item, index, items) =>
          items.findIndex((candidate) => candidate.slug === item.slug) === index,
      );

    if (!roles.some((item) => item.slug === activeRole)) {
      roles.push({ id: activeRole, name: activeRole, slug: activeRole });
    }

    const session: AuthSession = {
      accessToken: String(parsed.accessToken ?? ""),
      accountType: String(parsed.accountType ?? role),
      activeRole,
      expiresAt: typeof parsed.expiresAt === "number" ? parsed.expiresAt : null,
      mobile: String(parsed.mobile ?? ""),
      role,
      roles,
      userId: parsed.userId ? String(parsed.userId) : undefined,
      managerPermissions: parsed.managerPermissions,
      contextIdentity: parsed.contextIdentity,
      contextPermissions: parsed.contextPermissions,
    };

    if (JSON.stringify(parsed) !== JSON.stringify(session)) {
      window.localStorage.setItem(authSessionKey, JSON.stringify(session));
    }

    return session;
  } catch {
    clearStoredAuthSession();
    return null;
  }
}

export function getActiveAuthRole(session: AuthSession | null) {
  if (!session) return null;

  return normalizeAuthRoleSlug(session.activeRole ?? session.role);
}

export function setStoredActiveRole(activeRole: AuthRoleSlug) {
  const session = getStoredAuthSession();

  if (!session) return;

  const hasRole = session.roles.some((role) => role.slug === activeRole);
  const roles = hasRole
    ? session.roles
    : [{ id: activeRole, name: activeRole, slug: activeRole }, ...session.roles];

  setStoredAuthSession({
    ...session,
    activeRole,
    roles,
    managerPermissions: session.contextPermissions?.[activeRole],
    contextIdentity: undefined,
  });
}

export function clearStoredAuthSession() {
  window.localStorage.removeItem(authSessionKey);
  window.dispatchEvent(new CustomEvent(authSessionChangedEvent));
}

export function getStoredAccessToken() {
  return getStoredAuthSession()?.accessToken ?? "";
}

export function storePendingOtpMobile(mobile: string) {
  window.sessionStorage.setItem(pendingMobileKey, mobile);
}

export function getPendingOtpMobile() {
  return window.sessionStorage.getItem(pendingMobileKey) ?? "";
}

export function startOtpResendCooldown() {
  window.sessionStorage.setItem(otpResendAtKey, String(Date.now() + otpResendCooldownMilliseconds));
}

export function getOtpResendSecondsRemaining() {
  const resendAt = Number(window.sessionStorage.getItem(otpResendAtKey));

  if (!Number.isFinite(resendAt)) return 0;

  return Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
}

export function clearPendingOtpState() {
  window.sessionStorage.removeItem(pendingMobileKey);
  window.sessionStorage.removeItem(otpResendAtKey);
}

export function storeLoginRedirectPath(path: string) {
  window.sessionStorage.setItem(loginRedirectPathKey, path);
}

export function consumeLoginRedirectPath() {
  const path = window.sessionStorage.getItem(loginRedirectPathKey);
  window.sessionStorage.removeItem(loginRedirectPathKey);
  return path || "";
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === authSessionKey || event.key === null) {
      window.dispatchEvent(new CustomEvent(authSessionChangedEvent));
    }
  });
}
