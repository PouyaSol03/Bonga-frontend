import { type Dispatch, type SetStateAction } from "react";
import { type FilterState, type RangeValue } from "./filterTypes";
import { normalizeExactFilterValue } from "./numberValues";

export function useFilterValues(setFilters: Dispatch<SetStateAction<FilterState>>) {
  const setRangeValue = (id: string, key: keyof RangeValue, value: string) => {
    setFilters((current) => ({
      ...current,
      ranges: {
        ...current.ranges,
        [id]: {
          minimum: current.ranges[id]?.minimum ?? "",
          maximum: current.ranges[id]?.maximum ?? "",
          [key]: value,
        },
      },
    }));
  };

  const setSingleValue = (id: string, value: string) => {
    setFilters((current) => {
      const currentValue = current.singles[id];
      const isSameValue =
        currentValue !== undefined &&
        normalizeExactFilterValue(currentValue) === normalizeExactFilterValue(value);

      return {
        ...current,
        singles: {
          ...current.singles,
          [id]: isSameValue ? undefined : value,
        },
      };
    });
  };

  const RANGE_MULTI_IDS = new Set(["age", "floor", "unitsPerFloor"]);

  const toggleMultiValue = (id: string, value: string, options?: readonly { id: string }[]) => {
    setFilters((current) => {
      const selected = current.multis[id] ?? [];
      const normalizedValue = normalizeExactFilterValue(value);

      if (RANGE_MULTI_IDS.has(id) && options && options.length > 0) {
        const targetIndex = options.findIndex(
          (o) => normalizeExactFilterValue(o.id) === normalizedValue,
        );
        let nextSelected: string[];
        if (selected.length === 1) {
          const anchorIndex = options.findIndex(
            (o) => normalizeExactFilterValue(o.id) === normalizeExactFilterValue(selected[0]),
          );
          if (anchorIndex === targetIndex) {
            nextSelected = [];
          } else if (anchorIndex !== -1 && targetIndex !== -1) {
            const start = Math.min(anchorIndex, targetIndex);
            const end = Math.max(anchorIndex, targetIndex);
            nextSelected = options.slice(start, end + 1).map((o) => o.id);
          } else {
            nextSelected = [value];
          }
        } else {
          nextSelected = [value];
        }

        return {
          ...current,
          multis: {
            ...current.multis,
            [id]: nextSelected,
          },
        };
      }

      const hasValue = selected.some((item) => normalizeExactFilterValue(item) === normalizedValue);

      return {
        ...current,
        multis: {
          ...current.multis,
          [id]: hasValue
            ? selected.filter((item) => normalizeExactFilterValue(item) !== normalizedValue)
            : [...selected, value],
        },
      };
    });
  };

  const setToggleValue = (id: string, checked: boolean) => {
    setFilters((current) => ({
      ...current,
      toggles: {
        ...current.toggles,
        [id]: checked,
      },
    }));
  };

  return { setRangeValue, setSingleValue, toggleMultiValue, setToggleValue };
}
