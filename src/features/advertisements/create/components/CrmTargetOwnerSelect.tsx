import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listCrmUsers, listCrmAgencies, getCrmRecordId } from "../../../crm/api/crm.service";
import { fullName } from "../../../crm/layout/recordFormatters";
import { toEnglishDigits } from "../../../../shared/lib/numberUtils";
import { Typography } from "../../../../shared/ui/Typography";

export function CrmTargetOwnerSelect({
  type,
  value,
  onChange,
  onSelectName,
  onSelectRecord,
}: {
  type: "user" | "agency";
  value: string;
  onChange: (id: string) => void;
  onSelectName?: (name: string) => void;
  onSelectRecord?: (record: any) => void;
}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(type === "user" ? toEnglishDigits(query).replace(/\D/g, "") : query.trim());
    }, 400);
    return () => clearTimeout(handler);
  }, [query, type]);

  // When value changes externally (e.g. cleared), clear our local state
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!value) {
        setQuery("");
        setDebouncedQuery("");
        setSelectedLabel("");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [value]);

  const { data: initialRecord } = useQuery({
    queryKey: ["crm", type, "initial", value],
    queryFn: async () => {
      if (!value) return null;
      if (type === "agency") {
        const agencies = await listCrmAgencies();
        return agencies.find((item) => getCrmRecordId(item) === String(value)) ?? null;
      }
      return null;
    },
    enabled: Boolean(value) && !selectedLabel,
  });

  useEffect(() => {
    if (initialRecord && !selectedLabel) {
      const userDisplayName = fullName(initialRecord);
      const label =
        type === "user"
          ? `${userDisplayName !== "-" ? userDisplayName : "بدون نام"} - ${initialRecord.mobile || "بدون شماره"}`
          : String(initialRecord.name || "بدون نام");
      setSelectedLabel(label);
    }
  }, [initialRecord, selectedLabel, type]);

  const { data, isLoading } = useQuery({
    queryKey: ["crm", type, "search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return [];
      if (type === "user") {
        return await listCrmUsers({ mobile: debouncedQuery });
      } else {
        return await listCrmAgencies({ name: debouncedQuery });
      }
    },
    enabled: Boolean(debouncedQuery) && isFocused,
  });

  return (
    <div className="relative">
      <label className="border-outline bg-surface focus-within:border-primary flex h-14 flex-col rounded-xl border px-4 py-2 transition-colors">
        <Typography as="span" variant="label" size="small" weight="medium" className="text-on-surface-variant-low">
          {type === "user" ? "جستجوی کاربر (با شماره موبایل)" : "جستجوی آژانس (با نام)"}
        </Typography>
        <input
          className="text-on-surface placeholder:text-outline h-6 bg-transparent text-sm font-bold outline-none placeholder:font-normal"
          dir={type === "user" ? "ltr" : "rtl"}
          onChange={(event) => {
            setQuery(event.target.value);
            if (value) {
              onChange("");
              setSelectedLabel("");
            }
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={type === "user" ? "مثال: 0912..." : "نام آژانس..."}
          value={value ? selectedLabel || value : query}
        />
      </label>

      {isFocused && (debouncedQuery || isLoading) && !value && (
        <ul className="border-outline bg-surface absolute z-10 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border py-2 shadow-2xl">
          {isLoading ? (
            <li className="text-on-surface-variant-low px-4 py-3 text-sm">در حال جستجو...</li>
          ) : data && data.length > 0 ? (
            data.map((item) => {
              const id = getCrmRecordId(item);
              const userDisplayName = fullName(item);
              const label =
                type === "user"
                  ? `${userDisplayName !== "-" ? userDisplayName : "بدون نام"} - ${item.mobile || "بدون شماره"}`
                  : String(item.name || "بدون نام");

              return (
                <li
                  key={id}
                  className="border-outline cursor-pointer border-b px-4 py-3 text-sm transition-colors last:border-0"
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent blur
                    onChange(id);
                    onSelectName?.(label);
                    onSelectRecord?.(item);
                    setSelectedLabel(label);
                    setQuery("");
                    setIsFocused(false);
                  }}
                >
                  <div className="text-on-surface font-bold">{label}</div>
                  <div className="text-on-surface-variant-low mt-1 text-xs" dir="ltr">
                    {id}
                  </div>
                </li>
              );
            })
          ) : (
            <li className="text-on-surface-variant-low px-4 py-3 text-sm">موردی یافت نشد.</li>
          )}
        </ul>
      )}
    </div>
  );
}
