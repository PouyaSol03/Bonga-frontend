import { getActiveV2Role, type V2RoleSegment } from "../../../shared/api/api";
import { getActiveAuthRole, getStoredAuthSession } from "../../../shared/auth/auth-storage";
import type { PropertyRequestOwnerType, PropertyRequestScope } from "./property-request-types";

const V2_SUPPORTED_REQUEST_ROLES: ReadonlySet<V2RoleSegment> = new Set<V2RoleSegment>([
  "agency",
  "agency-consultant",
]);

export function resolvePropertyRequestOwnerType(): PropertyRequestOwnerType {
  const activeRole = getActiveAuthRole(getStoredAuthSession());
  if (activeRole === "real_estate_manager") return "agency";
  if (activeRole === "real_estate_consultant") return "agency-consultant";
  return "user";
}

export function resolvePropertyRequestScope(
  overrideOwner?: PropertyRequestOwnerType | "agent",
): PropertyRequestScope {
  const v2Role = getActiveV2Role();
  const ownerType: PropertyRequestOwnerType =
    overrideOwner === "agent" ? "user" : (overrideOwner ?? resolvePropertyRequestOwnerType());

  const roleSegment: V2RoleSegment =
    overrideOwner === "user"
      ? "personal"
      : overrideOwner === "agent"
        ? "independent-consultant"
        : overrideOwner === "agency-consultant"
          ? "agency-consultant"
          : overrideOwner === "agency"
            ? "agency"
            : v2Role;

  const isV2Supported =
    overrideOwner !== undefined || V2_SUPPORTED_REQUEST_ROLES.has(roleSegment);

  if (isV2Supported) {
    return {
      apiVersion: "v2",
      basePath: `${roleSegment}/requests`,
      ownerType,
      roleSegment,
    };
  }

  return {
    apiVersion: "v1",
    basePath: ownerType === "agency" ? "agency/requests" : "me/requests",
    ownerType,
    roleSegment,
  };
}

