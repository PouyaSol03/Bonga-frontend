import { type NeighborhoodDto } from "../../locations/api/neighborhood.service";
import { type SelectedNeighborhood } from "./filterTypes";

export const minNeighborhoodSearchLength = 2;

export const neighborhoodSearchDebounceMs = 250;

export function getNeighborhoodOptionId(
  neighborhood: Pick<NeighborhoodDto, "_id" | "id" | "name">,
) {
  return String(neighborhood.id ?? neighborhood._id ?? neighborhood.name);
}

export function toSelectedNeighborhood(neighborhood: NeighborhoodDto): SelectedNeighborhood {
  return {
    id: getNeighborhoodOptionId(neighborhood),
    name: neighborhood.name,
  };
}

const NEIGHBORHOOD_NAMES_STORAGE_KEY = "bonga_neighborhood_names_v1";

function readNeighborhoodNameCache(): Record<string, string> {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(NEIGHBORHOOD_NAMES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function rememberNeighborhoodNames(
  items: ReadonlyArray<Pick<NeighborhoodDto, "_id" | "id" | "name"> | SelectedNeighborhood>,
) {
  if (typeof window === "undefined" || items.length === 0) return;

  try {
    const cache = readNeighborhoodNameCache();
    let changed = false;

    for (const item of items) {
      const id = getNeighborhoodOptionId(item);
      const name = item.name?.trim();
      if (!id || !name || name === id) continue;
      if (cache[id] !== name) {
        cache[id] = name;
        changed = true;
      }
    }

    if (changed) {
      window.localStorage.setItem(NEIGHBORHOOD_NAMES_STORAGE_KEY, JSON.stringify(cache));
    }
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

export function getStoredNeighborhoodName(id: string): string | undefined {
  if (!id) return undefined;
  return readNeighborhoodNameCache()[String(id)];
}
