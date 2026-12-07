import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import type { CrmAgencyRejectReason } from "../api/crm.service";
import { ghostButtonClassName } from "../CrmLayout";
import { ModalShell } from "./ModalShell";

type CrmAgencyRejectModalProps = {
  agencyName: string;
  isError: boolean;
  isLoading: boolean;
  isSubmitting: boolean;
  pendingReasonId?: number;
  reasons: CrmAgencyRejectReason[];
  onClose: () => void;
  onRetry: () => void;
  onSelectReason: (reasonId: number) => void;
};

export function CrmAgencyRejectModal({
  agencyName,
  isError,
  isLoading,
  isSubmitting,
  pendingReasonId,
  reasons,
  onClose,
  onRetry,
  onSelectReason,
}: CrmAgencyRejectModalProps) {
  return (
    <ModalShell
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div className="w-[min(420px,92vw)] rounded-2xl bg-white p-6 text-right shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <Typography
              as="h3"
              variant="title"
              size="large"
              weight="semibold"
              className="text-lg font-extrabold text-[#1a1a1a]"
            >
              انتخاب دلیل رد آژانس
            </Typography>
            <Typography
              as="p"
              variant="body"
              size="small"
              weight="regular"
              className="mt-1 text-sm text-[#787f8d]"
            >
              {agencyName}
            </Typography>
          </div>
          <Button
            unstyled
            className={ghostButtonClassName}
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            انصراف
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2 py-2">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-11 animate-pulse rounded-xl bg-[#f3f4f6]" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-[#fde2e4] bg-[#fff5f6] p-4 text-center">
            <Typography as="p" variant="body" size="small" weight="regular" className="text-sm text-[#cc3342]">
              دریافت فهرست دلایل رد آژانس ناموفق بود.
            </Typography>
            <Button
              unstyled
              className="mt-3 rounded-lg border border-[#dce3ef] bg-white px-4 py-1.5 text-sm font-bold text-[#1a1a1a] hover:bg-[#f8f9fb]"
              onClick={onRetry}
              type="button"
            >
              تلاش مجدد
            </Button>
          </div>
        ) : reasons.length > 0 ? (
          <div className="flex flex-col gap-2">
            {reasons.map((reason) => {
              const isSubmittingReason = isSubmitting && pendingReasonId === reason.id;
              return (
                <Button
                  key={reason.id}
                  unstyled
                  className="flex h-11 w-full items-center justify-between rounded-xl border border-[#dce3ef] bg-white px-4 text-right text-sm font-bold text-[#1a1a1a] transition hover:border-[#cc3342] hover:bg-[#fff5f6] hover:text-[#cc3342] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                  onClick={() => onSelectReason(reason.id)}
                  type="button"
                >
                  <span>{reason.title}</span>
                  {isSubmittingReason ? (
                    <span className="text-xs font-normal text-[#787f8d]">در حال ثبت...</span>
                  ) : null}
                </Button>
              );
            })}
          </div>
        ) : (
          <Typography as="p" variant="body" size="small" weight="regular" className="py-4 text-center text-sm text-[#787f8d]">
            دلیلی برای رد آژانس یافت نشد.
          </Typography>
        )}
      </div>
    </ModalShell>
  );
}
