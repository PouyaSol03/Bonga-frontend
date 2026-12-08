import { getCrmFinanceClient, normalizeRows, unwrapRecord } from "./crmBase";

export type CrmPackageKind = "panel_subscription" | "credit_bundle";

export type CrmPackagePayload = {
  id?: string;
  slug: string;
  kind: CrmPackageKind;
  title: string;
  real_price: number;
  discount_percent: number;
  duration_days: number;
  ad_credit: number;
  special_credit: number;
  renew_credit: number;
  sort_order: number;
  is_active: boolean;
};

export type CrmCheckoutProductPayload = {
  title: string;
  description: string;
  price: number;
  credit_cost: number;
  duration_days: number | null;
  duration_months: number | null;
  is_active: boolean;
  sort_order: number;
  metadata: Record<string, unknown>;
};

export async function listCrmPackages() {
  const { client, prefix } = getCrmFinanceClient();
  return normalizeRows(await client.get(`${prefix}/packages`).json<unknown>());
}

export async function getCrmPackage(id: string) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(
    await client.get(`${prefix}/packages/${encodeURIComponent(id)}`).json<unknown>(),
    ["package", "data", "result"],
  );
}

export async function updateCrmPackage(id: string, payload: CrmPackagePayload) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(
    await client
      .patch(`${prefix}/packages/${encodeURIComponent(id)}`, { json: payload })
      .json<unknown>(),
    ["package", "data", "result"],
  );
}

export async function createCrmPackage(payload: CrmPackagePayload) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(await client.post(`${prefix}/packages`, { json: payload }).json<unknown>(), [
    "package",
    "data",
    "result",
  ]);
}

export type CrmAgencyTrialPayload = {
  ad_credit: number;
  renew_credit: number;
  special_credit: number;
};

export async function getCrmAgencyTrial(): Promise<CrmAgencyTrialPayload> {
  const { client, prefix } = getCrmFinanceClient();
  const res = await client
    .get(`${prefix}/packages/agency-trial`)
    .json<{ status?: boolean; trial?: Partial<CrmAgencyTrialPayload> }>();
  return {
    ad_credit: Number(res?.trial?.ad_credit ?? 0),
    renew_credit: Number(res?.trial?.renew_credit ?? 0),
    special_credit: Number(res?.trial?.special_credit ?? 0),
  };
}

export async function updateCrmAgencyTrial(payload: CrmAgencyTrialPayload) {
  const { client, prefix } = getCrmFinanceClient();
  return client
    .put(`${prefix}/packages/agency-trial`, { json: payload })
    .json<{ status?: boolean; trial?: CrmAgencyTrialPayload }>();
}

export function deleteCrmPackage(id: string) {
  const { client, prefix } = getCrmFinanceClient();
  return client.delete(`${prefix}/packages/${encodeURIComponent(id)}`).json<unknown>();
}

export async function listCrmCheckoutProducts() {
  const { client, prefix } = getCrmFinanceClient();
  return normalizeRows(await client.get(`${prefix}/advertise-checkout-products`).json<unknown>());
}

export async function getCrmCheckoutProduct(slug: string) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(
    await client
      .get(`${prefix}/advertise-checkout-products/${encodeURIComponent(slug)}`)
      .json<unknown>(),
    ["product", "data"],
  );
}

export async function updateCrmCheckoutProduct(slug: string, payload: CrmCheckoutProductPayload) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(
    await client
      .patch(`${prefix}/advertise-checkout-products/${encodeURIComponent(slug)}`, { json: payload })
      .json<unknown>(),
    ["product", "data"],
  );
}

export async function updateCrmCheckoutProductStatus(slug: string, isActive: boolean) {
  const { client, prefix } = getCrmFinanceClient();
  return unwrapRecord(
    await client
      .patch(`${prefix}/advertise-checkout-products/${encodeURIComponent(slug)}/status`, {
        json: { is_active: isActive },
      })
      .json<unknown>(),
    ["product", "data"],
  );
}
