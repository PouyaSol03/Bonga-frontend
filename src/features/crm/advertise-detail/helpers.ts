import { getCrmRecordId, type CrmRecord } from "../api/crm.service";
import { featureLabelMap, formCodeLabels, type FeatureRecord } from "./constants";

export function readText(record: CrmRecord | undefined, keys: string[], fallback = ""): string {
  if (!record) return fallback;

  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }

  return fallback;
}

export function readNestedName(record: CrmRecord | undefined, keys: string[]): string {
  if (!record) return "";

  for (const key of keys) {
    const value = record[key];

    if (value && typeof value === "object" && !Array.isArray(value)) {
      const name = readText(value as CrmRecord, ["name", "title", "label"]);
      if (name) return name;
    }
  }

  return "";
}

export function readNestedId(record: CrmRecord | undefined, keys: string[]): string {
  if (!record) return "";

  for (const key of keys) {
    const value = record[key];

    if (value && typeof value === "object" && !Array.isArray(value)) {
      const id = readText(value as CrmRecord, ["id", "_id"]);
      if (id) return id;
    }
  }

  return "";
}

export function looksLikeRecordId(value: string): boolean {
  return /^[a-f\d]{20,}$/i.test(value) || /^\d{8,}$/.test(value);
}

export function readHumanText(record: CrmRecord | undefined, keys: string[]): string {
  const value = readText(record, keys);
  return value && !looksLikeRecordId(value) ? value : "";
}

export function normalizeFeatures(advertise: CrmRecord | undefined): FeatureRecord[] {
  if (!advertise) return [];

  const featureMap = new Map<string, FeatureRecord>();

  // Process features, dynamicFields, and dynamic_fields.
  // dynamic_fields usually contains richest metadata (key, label, type, value).
  const candidateSources = ["features", "dynamicFields", "dynamic_fields"];

  for (const sourceKey of candidateSources) {
    const value = advertise[sourceKey];

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && typeof item === "object" && !Array.isArray(item)) {
          const rec = item as FeatureRecord;
          const k = getFeatureKey(rec);
          if (k) {
            const existing = featureMap.get(k);
            if (!existing) {
              featureMap.set(k, rec);
            } else {
              featureMap.set(k, { ...existing, ...rec });
            }
          }
        }
      }
    } else if (value && typeof value === "object") {
      for (const [k, itemValue] of Object.entries(value as CrmRecord)) {
        if (!featureMap.has(k)) {
          featureMap.set(k, { key: k, label: k, value: itemValue });
        }
      }
    }
  }

  return Array.from(featureMap.values());
}

export function getFeatureKey(feature: FeatureRecord): string {
  if (feature.key && typeof feature.key === "string" && feature.key.trim()) {
    return feature.key.trim();
  }
  if (feature.code && typeof feature.code === "string" && feature.code.trim()) {
    return feature.code.trim();
  }
  return readText(feature, ["name", "label"]);
}

export function getFeatureValue(features: FeatureRecord[], keys: string[]): unknown {
  for (const key of keys) {
    const feature = features.find((item) => getFeatureKey(item) === key);

    if (feature && feature.value !== undefined && feature.value !== null && feature.value !== "") {
      return feature.value;
    }
  }

  return undefined;
}

export function getFormName(formCode: string): string {
  return formCodeLabels[formCode] ?? "فرم آگهی ثبت‌شده";
}

export function findRecordNameById(records: CrmRecord[], id: string): string {
  for (const record of records) {
    if (getCrmRecordId(record) === id) {
      return readText(record, ["name", "title", "label"]);
    }

    const children = Array.isArray(record.children) ? (record.children as CrmRecord[]) : [];
    const nestedName = findRecordNameById(children, id);
    if (nestedName) return nestedName;
  }

  return "";
}

export function getFeatureDisplayLabel(feature: FeatureRecord): string {
  const key = getFeatureKey(feature);
  const explicitLabel = readText(feature, ["display_name", "displayName", "title"]);
  if (explicitLabel) return explicitLabel;

  const label = readText(feature, ["label"]);
  if (label && label !== key && !/^[a-z0-9_]+$/i.test(label)) {
    return label;
  }

  return featureLabelMap[key] || label || key || "ویژگی";
}

export type ProjectDetailItem = {
  meterage?: number | string;
  rooms?: string[];
  floors?: string[];
  positions?: string[];
};

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "string" || typeof item === "number" ? String(item).trim() : "",
      )
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  if (typeof value === "number" && Number.isFinite(value)) return [String(value)];
  return [];
}

export function parseProjectDetails(raw: unknown): ProjectDetailItem[] {
  let source = raw;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(source)) return [];

  return source
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item),
    )
    .map((item) => ({
      meterage:
        typeof item.meterage === "number" || typeof item.meterage === "string"
          ? item.meterage
          : undefined,
      rooms: toStringList(item.rooms),
      floors: toStringList(item.floors),
      positions: toStringList(item.positions),
    }))
    .filter(
      (item) =>
        (item.meterage !== undefined && String(item.meterage).trim() !== "") ||
        (item.rooms && item.rooms.length > 0) ||
        (item.floors && item.floors.length > 0) ||
        (item.positions && item.positions.length > 0),
    );
}
