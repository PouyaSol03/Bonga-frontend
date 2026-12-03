import { apiV2, type ApiQueryParams } from "../../../../shared/api/api";
import type { AuthRoleSlug } from "../../../../shared/auth/auth-storage";
import { crmSessionRoleSlugs } from "../../layout/navigation";
import {
  CRM_ADVERTISE_MANAGER,
  CRM_FINANCE_MANAGER,
  SUPER_ADMIN,
  SUPPORT,
} from "../../../../shared/constants/roles.constants";

export function resolveCrmContextPrefix(preferredRole?: AuthRoleSlug): string {
  const roles = crmSessionRoleSlugs();
  if (roles.includes(SUPER_ADMIN)) return "panel/crm-admin";
  if (preferredRole === CRM_FINANCE_MANAGER && roles.includes(CRM_FINANCE_MANAGER)) {
    return "panel/crm-finance";
  }
  if (preferredRole === CRM_ADVERTISE_MANAGER && roles.includes(CRM_ADVERTISE_MANAGER)) {
    return "panel/crm-advertise";
  }
  if (preferredRole === SUPPORT && roles.includes(SUPPORT)) {
    return "panel/crm-support";
  }
  if (roles.includes(CRM_FINANCE_MANAGER)) return "panel/crm-finance";
  if (roles.includes(CRM_ADVERTISE_MANAGER)) return "panel/crm-advertise";
  if (roles.includes(SUPPORT)) return "panel/crm-support";
  return "panel/crm-admin";
}

export function getCrmRoleClient(targetRole: AuthRoleSlug, _contextPrefix: string) {
  const roles = crmSessionRoleSlugs();
  const useContext = roles.includes(targetRole) && !roles.includes(SUPER_ADMIN);
  return {
    client: apiV2,
    isRoleContext: useContext,
    prefix: resolveCrmContextPrefix(targetRole),
  };
}

export function getCrmAdminClient() {
  return {
    client: apiV2,
    prefix: resolveCrmContextPrefix(),
  };
}

export function getCrmFinanceClient() {
  const result = getCrmRoleClient(CRM_FINANCE_MANAGER, "crm-finance");
  return {
    ...result,
    isFinanceContext: result.isRoleContext,
  };
}

export function getCrmAdvertiseClient() {
  return getCrmRoleClient(CRM_ADVERTISE_MANAGER, "crm-advertise");
}

export function getCrmSupportClient() {
  return getCrmRoleClient(SUPPORT, "crm-support");
}

export type CrmRecord = Record<string, unknown>;

export const rowContainerKeys = [
  "data",
  "advertise",
  "advertises",
  "users",
  "agencies",
  "categories",
  "cities",
  "neighborhoods",
  "sub_neighborhood",
  "sub_neighborhoods",
  "subNeighborhood",
  "subNeighborhoods",
  "items",
  "list",
  "packages",
  "payments",
  "transactions",
  "reports",
  "advertise_reports",
  "user_reports",
  "chat_reports",
  "result",
] as const;

export function compactSearchParams(params: ApiQueryParams) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  ) as Record<string, string | number | boolean>;
}

export function normalizeRows(payload: unknown): CrmRecord[] {
  if (Array.isArray(payload)) return payload as CrmRecord[];
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;

  for (const key of rowContainerKeys) {
    const value = record[key];

    if (Array.isArray(value)) return value as CrmRecord[];
  }

  for (const key of rowContainerKeys) {
    const value = record[key];

    if (value && typeof value === "object" && !Array.isArray(value)) {
      const nestedRows = normalizeRows(value);

      if (nestedRows.length > 0) return nestedRows;
    }
  }

  return [];
}

export function unwrapRecord(payload: unknown, keys: string[]): CrmRecord {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};

  let current = payload as CrmRecord;
  const visited = new Set<CrmRecord>();

  while (!visited.has(current)) {
    visited.add(current);
    let next: CrmRecord | null = null;

    for (const key of keys) {
      const value = current[key];

      if (value && typeof value === "object" && !Array.isArray(value)) {
        next = value as CrmRecord;
        break;
      }
    }

    if (!next) return current;
    current = next;
  }

  return current;
}

export function getCrmRecordId(record: CrmRecord) {
  const value = record.id ?? record._id;
  return value === undefined || value === null ? "" : String(value);
}

export function findPaginationRecord(payload: unknown): CrmRecord {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};

  const current = payload as CrmRecord;
  const hasPagination = ["total", "count", "page", "current_page", "per_page", "perPage"].some(
    (key) => current[key] !== undefined,
  );

  if (hasPagination) return current;

  for (const key of ["data", "result", "meta", "pagination"]) {
    const nested = current[key];
    const match = findPaginationRecord(nested);

    if (Object.keys(match).length > 0) return match;
  }

  return {};
}

export function generateRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

