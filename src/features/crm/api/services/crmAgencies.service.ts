import { apiV2 as api, type ApiQueryParams } from "../../../../shared/api/api";
import { compactSearchParams, getCrmAdvertiseClient, normalizeRows } from "./crmBase";

export type CrmAgencyFilters = {
  name?: string;
  trusted?: boolean;
};

export type CrmAgencyReviewStatus = "accept" | "reject";

export type CrmAgencyRejectReason = {
  id: number;
  title: string;
};

type CrmAgencyRejectReasonsResponse = {
  status?: boolean;
  list?: Array<{ id?: unknown; title?: unknown }>;
  data?: Array<{ id?: unknown; title?: unknown }>;
};

export type CreateCrmAgencyPayload = {
  owner_user_id: number;
  name: string;
  phone1: string;
  address: string;
  neighborhood_id: number;
  lat: number;
  lng: number;
};

export async function listCrmAgencies(filters: CrmAgencyFilters = {}) {
  const searchParams: ApiQueryParams = {
    page: 1,
    per_page: 50,
    name: filters.name?.trim(),
    trusted: filters.trusted,
  };

  return normalizeRows(
    await api
      .get("panel/crm-admin/agency/list", { searchParams: compactSearchParams(searchParams) })
      .json<unknown>(),
  );
}

export async function listCrmAgencyRejectReasons(): Promise<CrmAgencyRejectReason[]> {
  const response = await api
    .get("panel/crm-admin/agency/reject-reasons")
    .json<CrmAgencyRejectReasonsResponse>();
  const rawList = Array.isArray(response?.list)
    ? response.list
    : Array.isArray(response?.data)
      ? response.data
      : [];

  return rawList.flatMap((item: { id?: unknown; title?: unknown }) => {
    const id = Number(item?.id);
    const title = typeof item?.title === "string" ? item.title.trim() : "";
    return Number.isFinite(id) && title ? [{ id, title }] : [];
  });
}

export function updateCrmAgencyStatus(id: string, status: CrmAgencyReviewStatus) {
  return api.post(`panel/crm-admin/agency/update/${id}`, { json: { status } }).json<unknown>();
}

export function rejectCrmAgency(id: string, rejectReasonId: number) {
  return api
    .post(`panel/crm-admin/agency/update/${id}`, {
      json: { status: "reject", reject_reason_id: rejectReasonId },
    })
    .json<unknown>();
}

export function setCrmAgencyTrusted(id: string, isTrusted: boolean) {
  return api
    .post(`panel/crm-admin/agency/trusted/${encodeURIComponent(id)}`, {
      json: { is_trusted: isTrusted },
    })
    .json<unknown>();
}

export function createCrmAgency(payload: CreateCrmAgencyPayload) {
  const body: Record<string, unknown> = {
    owner_user_id: Number(payload.owner_user_id),
    name: payload.name.trim(),
    phone1: payload.phone1.trim(),
    address: payload.address.trim(),
    neighborhood_id: Number(payload.neighborhood_id),
    lat: Number(payload.lat),
    lng: Number(payload.lng),
  };

  const { client, prefix } = getCrmAdvertiseClient();
  return client.post(`${prefix}/agency/create`, { json: body }).json<unknown>();
}
