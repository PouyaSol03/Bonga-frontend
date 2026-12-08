import { apiV2 as api, type ApiQueryParams } from "../../../../shared/api/api";
import { compactSearchParams, getCrmAdvertiseClient, normalizeRows, type CrmRecord } from "./crmBase";

export type CrmConsultantType = "independent" | "dependent";
export type CrmConsultantStatus = "pending" | "accept" | "reject";

export type CrmAgentFilters = {
  type?: CrmConsultantType;
  status?: CrmConsultantStatus;
  search?: string;
  page?: number;
  perPage?: number;
  agencyId?: string;
};

export type CrmConsultantPayload = {
  name: string;
  family: string;
  mobile: string;
  status: CrmConsultantStatus;
  type: CrmConsultantType;
  agency_id: string | number | null;
};

export type CrmUserFilters = {
  mobile?: string;
  name?: string;
  nationalnumber?: string;
};

export type CreateCrmUserPayload = {
  mobile: string;
  name: string;
  family: string;
};

export async function listCrmAgents(filters: CrmAgentFilters = {}) {
  return normalizeRows(
    await api
      .get("panel/crm-admin/consultant/list", {
        searchParams: compactSearchParams({
          type: filters.type,
          status: filters.status,
          search: filters.search?.trim(),
          page: filters.page ?? 1,
          per_page: filters.perPage ?? 100,
          agency_id: filters.agencyId?.trim(),
        }),
      })
      .json<unknown>(),
  );
}

export function createCrmConsultant(payload: CrmConsultantPayload) {
  return api.post("panel/crm-admin/consultant", { json: payload }).json<unknown>();
}

export function updateCrmConsultant(id: string, payload: Partial<CrmConsultantPayload>) {
  return api.patch(`panel/crm-admin/consultant/${encodeURIComponent(id)}`, { json: payload }).json<unknown>();
}

export async function listCrmAgencyAgents(agencyId: string) {
  return listCrmAgents({ agencyId, page: 1, perPage: 100, type: "dependent" });
}

export async function listCrmUsers(filters: CrmUserFilters = {}) {
  const searchParams: ApiQueryParams = {
    page: 1,
    per_page: 50,
    mobile: filters.mobile?.trim(),
    name: filters.name?.trim(),
    nationalnumber: filters.nationalnumber?.trim(),
  };

  return normalizeRows(
    await api
      .get("panel/crm-admin/user/list", { searchParams: compactSearchParams(searchParams) })
      .json<unknown>(),
  );
}

export function createCrmUser(payload: CreateCrmUserPayload) {
  const body: Record<string, unknown> = {
    mobile: payload.mobile.trim(),
    name: payload.name.trim(),
    family: payload.family.trim(),
  };

  const { client, prefix } = getCrmAdvertiseClient();
  return client.post(`${prefix}/user/create`, { json: body }).json<unknown>();
}

export function saveCrmUser(id: string | null, payload: CrmRecord) {
  if (!id) {
    return createCrmUser({
      family: String(payload.family ?? ""),
      mobile: String(payload.mobile ?? ""),
      name: String(payload.name ?? ""),
    });
  }

  return api.post(`panel/crm-admin/user/update/${id}`, { json: payload }).json<unknown>();
}

export function toggleCrmUserStatus(id: string) {
  return api.get(`panel/crm-admin/user/status/${id}`).json<unknown>();
}

export function updateCrmUserAuthorization(
  id: string,
  status: "accept" | "reject" | "toggle",
  reason?: string,
) {
  return api.post(`panel/crm-admin/user/authorize/${id}`, { json: { reason, status } }).json<unknown>();
}

export function chargeCrmUserBalance(id: string | number, amount: number) {
  return api.post(`panel/crm-admin/user/charge-balance/${id}`, { json: { amount } }).json<unknown>();
}
