import { getActiveAuthRole, getStoredAuthSession } from "../auth/auth-storage";
import { baseUrlV2, getRequestPathname } from "./apiUrlHelpers";

export type ApiUserType =
  | "superadmin"
  | "user"
  | "real_estate_manager"
  | "real_estate_consultant"
  | "independent_consultant"
  | "crm_advertise_manager"
  | "crm_finance_manager"
  | "crm_support";

const allowedApiUserTypes = new Set<ApiUserType>([
  "superadmin",
  "user",
  "real_estate_manager",
  "real_estate_consultant",
  "independent_consultant",
  "crm_advertise_manager",
  "crm_finance_manager",
  "crm_support",
]);

function isCrmOrAdminContext(request?: Request): boolean {
  if (typeof window !== "undefined" && window.location?.pathname) {
    const pagePath = window.location.pathname.toLowerCase();
    if (
      pagePath.startsWith("/crm") ||
      pagePath.startsWith("/super-admin") ||
      pagePath.startsWith("/superadmin")
    ) {
      return true;
    }
  }

  if (request) {
    const requestPath = getRequestPathname(request).toLowerCase();
    if (
      requestPath.startsWith("/crm") ||
      requestPath.startsWith("/panel") ||
      requestPath.startsWith("/super-admin") ||
      requestPath.startsWith("/superadmin")
    ) {
      return true;
    }
  }

  return false;
}

export function getApiUserType(request?: Request): ApiUserType {
  const activeRole = getActiveAuthRole(getStoredAuthSession());
  const candidate = activeRole === "super-admin" ? "superadmin" : activeRole;

  if (
    candidate === "superadmin" ||
    candidate === "crm_advertise_manager" ||
    candidate === "crm_finance_manager" ||
    candidate === "crm_support"
  ) {
    return isCrmOrAdminContext(request) ? (candidate as ApiUserType) : "user";
  }

  if (candidate && allowedApiUserTypes.has(candidate as ApiUserType)) {
    return candidate as ApiUserType;
  }

  return "user";
}

export type V2RoleSegment =
  "agency" | "independent-consultant" | "personal" | "agency-consultant" | "superadmin";

export function getV2RoleSegment(role?: string | null): V2RoleSegment {
  switch (role) {
    case "agency":
    case "real_estate_manager":
      return "agency";
    case "independent-consultant":
    case "independent_consultant":
      return "independent-consultant";
    case "agency-consultant":
    case "real_estate_consultant":
      return "agency-consultant";
    case "superadmin":
    case "super-admin":
      return "superadmin";
    case "personal":
    case "user":
    default:
      return "personal";
  }
}

export function getActiveV2Role(): V2RoleSegment {
  return getV2RoleSegment(getActiveAuthRole(getStoredAuthSession()));
}

export function resolveV2Url(inputUrl: string): string {
  const base = baseUrlV2 || "/api/v2";
  if (!base) return inputUrl;

  try {
    const fallbackOrigin =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "http://localhost";
    const parsedBase = new URL(base, fallbackOrigin);
    const currentUrl = new URL(inputUrl, parsedBase.origin);

    const basePath = parsedBase.pathname.replace(/\/+$/, "");
    let endpoint = currentUrl.pathname;
    if (endpoint.startsWith(basePath)) endpoint = endpoint.slice(basePath.length);
    endpoint = endpoint.replace(/^\/+/, "");

    const v2Roles: V2RoleSegment[] = [
      "agency",
      "independent-consultant",
      "personal",
      "agency-consultant",
      "superadmin",
    ];

    const isGlobalEndpoint =
      endpoint === "auth" ||
      endpoint.startsWith("auth/") ||
      endpoint === "public" ||
      endpoint.startsWith("public/") ||
      endpoint === "panel" ||
      endpoint.startsWith("panel/") ||
      /^crm-[a-z-]+(?:\/|$)/.test(endpoint);

    const isShowEndpoint = /(?:^|\/)show(?:\/|$)/.test(endpoint);
    if (!isGlobalEndpoint && !isShowEndpoint && /^superadmin(?:\/|$)/.test(endpoint)) {
      endpoint = endpoint.replace(/^superadmin(?=\/|$)/, "personal");
    }

    const hasRole =
      isGlobalEndpoint || v2Roles.some((r) => endpoint === r || endpoint.startsWith(`${r}/`));
    const activeRole = hasRole ? "" : getActiveV2Role();
    const role = activeRole === "superadmin" && !isShowEndpoint ? "personal" : activeRole;
    const finalEndpoint = hasRole ? endpoint : endpoint ? `${role}/${endpoint}` : role;
    const finalPath = `${basePath}/${finalEndpoint}`.replace(/\/+/g, "/");

    return `${currentUrl.origin}${finalPath}${currentUrl.search}`;
  } catch {
    return inputUrl;
  }
}

export function rewriteBusinessUrlToPersonal(inputUrl: string): string | null {
  const base = baseUrlV2 || "/api/v2";
  if (!base) return null;

  try {
    const fallbackOrigin =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "http://localhost";
    const parsedBase = new URL(base, fallbackOrigin);
    const currentUrl = new URL(inputUrl, parsedBase.origin);
    const basePath = parsedBase.pathname.replace(/\/+$/, "");

    for (const segment of ["agency", "agency-consultant", "independent-consultant"]) {
      const prefix = `${basePath}/${segment}`.replace(/\/+/g, "/");
      if (currentUrl.pathname === prefix || currentUrl.pathname.startsWith(`${prefix}/`)) {
        const suffix = currentUrl.pathname.slice(prefix.length);
        if (!/^\/me\/show\/?$/.test(suffix)) {
          return null;
        }
        const nextPath = `${basePath}/personal${suffix}`.replace(/\/+/g, "/");
        return `${currentUrl.origin}${nextPath}${currentUrl.search}`;
      }
    }

    return null;
  } catch {
    return null;
  }
}
