export const advertiserOptions = ["آژانس املاک", "شخصی", "مشاور"];

const advertiserToOwnerTypeMap: Record<string, string> = {
  "آژانس املاک": "agency",
  شخصی: "personal",
  مشاور: "agent",
};

const ownerTypeToAdvertiserMap: Record<string, string> = {
  agency: "آژانس املاک",
  personal: "شخصی",
  user: "شخصی",
  agent: "مشاور",
};

export function toOwnerTypeParam(advertiser?: string): string {
  if (!advertiser) return "";
  return advertiserToOwnerTypeMap[advertiser] ?? advertiser;
}

export function fromOwnerTypeParam(ownerType?: string | null): string | undefined {
  if (!ownerType) return undefined;
  return ownerTypeToAdvertiserMap[ownerType] ?? ownerType;
}

export const publicationTimeOptions = [
  "یک ساعت پیش",
  "سه ساعت پیش",
  "یک روز پیش",
  "یک هفته پیش",
  "یک ماه پیش",
];
