import { useEffect, useState } from "react";
import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";
import type { CrmAgencyTrialPayload } from "../../api/crm.service";

const TRIAL_CREDIT_FIELDS: ReadonlyArray<{
  key: keyof CrmAgencyTrialPayload;
  label: string;
}> = [
  { key: "ad_credit", label: "اعتبار آگهی" },
  { key: "renew_credit", label: "اعتبار بروزرسانی" },
  { key: "special_credit", label: "اعتبار ویژه" },
];

type AgencyTrialQuotaCardProps = {
  initialData?: CrmAgencyTrialPayload;
  isLoading: boolean;
  isSaving: boolean;
  onSave: (payload: CrmAgencyTrialPayload) => void;
};

export function AgencyTrialQuotaCard({
  initialData,
  isLoading,
  isSaving,
  onSave,
}: AgencyTrialQuotaCardProps) {
  const [draft, setDraft] = useState<CrmAgencyTrialPayload>({
    ad_credit: 0,
    renew_credit: 0,
    special_credit: 0,
  });

  useEffect(() => {
    if (initialData) {
      setDraft(initialData);
    }
  }, [initialData]);

  const isDirty =
    !initialData ||
    draft.ad_credit !== initialData.ad_credit ||
    draft.renew_credit !== initialData.renew_credit ||
    draft.special_credit !== initialData.special_credit;

  return (
    <section className="mb-6 rounded-xl bg-white p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typography
            as="h2"
            variant="title"
            size="medium"
            weight="semibold"
            className="text-on-surface"
          >
            سهمیه رایگان ثبت‌نام آژانس
          </Typography>
          <Typography
            as="p"
            variant="body"
            size="small"
            className="text-on-surface-variant-low mt-1"
          >
            مقدار اعتبار رایگان اولیه هنگام ثبت‌نام آژانس جدید
          </Typography>
        </div>
        <Button
          variant="primary"
          size="medium"
          disabled={isLoading || isSaving || !isDirty}
          onClick={() => onSave(draft)}
        >
          {isSaving ? "در حال ذخیره..." : "ذخیره سهمیه رایگان"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {TRIAL_CREDIT_FIELDS.map(({ key, label }) => (
          <label
            key={key}
            className="text-on-surface-variant flex flex-col gap-1.5 text-sm font-medium"
          >
            <span>{label}</span>
            <input
              type="number"
              min={0}
              value={draft[key]}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  [key]: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="border-outline bg-surface text-on-surface focus:border-primary rounded-lg border px-3 py-2 text-sm outline-none"
            />
          </label>
        ))}
      </div>
    </section>
  );
}
