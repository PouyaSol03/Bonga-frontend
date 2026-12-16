import { useEffect, useState } from "react";
import {
  formatJalaliYmdDisplay,
  getTodayJalaliYmd,
} from "../../../../shared/lib/jalaliDateFormat";
import { Typography } from "../../../../shared/ui/Typography";
import { Chip } from "../../../../shared/ui/Chip";
import { TextField } from "../../../../shared/ui/TextField";
import { SelectField } from "../../../../shared/ui/SelectField";
import { Button } from "../../../../shared/ui/Button";
import { RadioIndicator } from "../../../../shared/components/RadioIndicator";
import { TimePickerBottomSheet } from "../../../../shared/components/TimePickerBottomSheet";
import { JalaliDatePickerSheet } from "../../../advertisements/create/steps/project/JalaliDatePickerSheet";
import { toPersianNumber as toPersianDigits } from "../../../../shared/lib/numberUtils";
import LinearCalendar from "../../../../shared/icons/LinearCalendar";
import LinearCancelCircle from "../../../../shared/icons/LinearCancelCircle";
import LinearRefresh from "../../../../shared/icons/LinearRefresh";
import type { AdvertisementV2LeadCancelReason } from "../../api/v2";
import LinearArrowLeft2 from "../../../../shared/icons/LinearArrowLeft2";

const STATUS_OPTIONS = ["قرار بازدید", "پیگیری", "انصراف"] as const;

function normalizeStatusLabel(status?: string): string {
  if (!status) return "";
  if (status === "بازدید" || status === "visit") return "قرار بازدید";
  if (status === "followup") return "پیگیری";
  if (status === "cancel" || status === "لغو شده") return "انصراف";
  return status;
}

interface ViewAdLeadStatusSectionProps {
  initialStatus?: string;
  initialDate?: string;
  initialTime?: string;
  cancelReasons?: AdvertisementV2LeadCancelReason[];
  isSubmitting?: boolean;
  onVisitConfirmed?: (
    date: string,
    time: string,
    status: "visit" | "followup" | "visited",
  ) => void;
  onCancelConfirmed?: (cancelReasonId: number) => void;
}

export function ViewAdLeadStatusSection({
  initialStatus = "",
  initialDate,
  initialTime,
  cancelReasons = [],
  isSubmitting = false,
  onVisitConfirmed,
  onCancelConfirmed,
}: ViewAdLeadStatusSectionProps) {
  const normalizedInitialStatus = normalizeStatusLabel(initialStatus);
  const initialValid = STATUS_OPTIONS.includes(
    normalizedInitialStatus as (typeof STATUS_OPTIONS)[number]
  )
    ? normalizedInitialStatus
    : "";

  const resolvedInitialDate = initialDate || getTodayJalaliYmd();
  const resolvedInitialTime = initialTime || "18:00";

  const [isReactivating, setIsReactivating] = useState(initialValid === "انصراف");
  const [selectedStatus, setSelectedStatus] = useState<string>(initialValid);
  const [visitDate, setVisitDate] = useState(resolvedInitialDate);
  const [visitTime, setVisitTime] = useState(resolvedInitialTime);
  const [selectedCancelReasonId, setSelectedCancelReasonId] = useState<number | null>(
    cancelReasons[0]?.id ?? null,
  );
  const [isVisited, setIsVisited] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);

  useEffect(() => {
    setIsReactivating(initialValid === "انصراف");
    setSelectedStatus(initialValid);
  }, [initialValid]);

  useEffect(() => {
    setVisitDate(resolvedInitialDate);
  }, [resolvedInitialDate]);

  useEffect(() => {
    setVisitTime(resolvedInitialTime);
  }, [resolvedInitialTime]);

  useEffect(() => {
    if (selectedCancelReasonId === null && cancelReasons.length > 0) {
      setSelectedCancelReasonId(cancelReasons[0].id);
    }
  }, [cancelReasons, selectedCancelReasonId]);

  const normalizeDigits = (val: string) =>
    val.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

  const hasScheduleChanges =
    selectedStatus !== initialValid ||
    normalizeDigits(visitDate) !== normalizeDigits(resolvedInitialDate) ||
    normalizeDigits(visitTime) !== normalizeDigits(resolvedInitialTime);

  const handleVisitedOrSaveClick = () => {
    if (isSubmitting) return;
    if (selectedStatus === "قرار بازدید" && !hasScheduleChanges) {
      if (isVisited) return;
      setIsVisited(true);
      onVisitConfirmed?.(visitDate, toPersianDigits(visitTime), "visited");
      return;
    }
    if (!visitDate.trim()) return;
    const stageKey: "visit" | "followup" =
      selectedStatus === "پیگیری" ? "followup" : "visit";
    onVisitConfirmed?.(visitDate, toPersianDigits(visitTime), stageKey);
  };

  if (isReactivating) {
    return (
      <section className="bg-surface flex flex-col gap-4 p-4">
        <Typography as="h3" variant="title" size="medium" weight="medium" className="text-on-surface">
          انتخاب وضعیت سرنخ
        </Typography>

        <div className="border-surface-container flex flex-col items-center rounded-2xl border px-4 py-6 text-center">
          <div className="bg-tertiary/12 text-tertiary mb-3 flex h-12 w-12 items-center justify-center rounded-full">
            <LinearRefresh className="h-8 w-8" />
          </div>

          <Typography
            as="h4"
            variant="label"
            size="large"
            weight="medium"
            className="text-tertiary"
          >
            فعال سازی مجدد سرنخ
          </Typography>

          <Typography
            as="p"
            variant="body"
            size="medium"
            weight="regular"
            className="text-on-surface-variant"
          >
            این سرنخ قبلاً انصراف داده است.
            <br />
            آیا می‌خواهید آن را مجدداً فعال کنید؟
          </Typography>

          <div className="mt-4 flex items-center justify-center gap-2.5 [direction:rtl]">
            <span className="bg-surface-container text-on-surface-variant inline-flex items-center rounded-lg px-3 py-1.5">
              <Typography as="span" variant="label" size="small" weight="medium">
                انصراف
              </Typography>
            </span>
            <LinearArrowLeft2 className="text-on-surface-variant h-5 w-5 shrink-0" />
            <span className="bg-tertiary/12 text-tertiary inline-flex items-center rounded-lg px-3 py-1.5">
              <Typography as="span" variant="label" size="small" weight="medium">
                قرار بازدید
              </Typography>
            </span>
          </div>

          <Button
            className="mt-5"
            onClick={() => {
              setIsReactivating(false);
              setSelectedStatus("قرار بازدید");
            }}
            radius="medium"
            size="x-medium"
            type="button"
            variant="primary"
          >
            تایید فعالسازی مجدد
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-surface flex flex-col gap-4 p-4">
      <Typography as="h3" variant="title" size="medium" weight="medium" className="text-on-surface">
        انتخاب وضعیت سرنخ
      </Typography>

      <div className="flex items-center gap-2">
        {STATUS_OPTIONS.map((status) => {
          const isSelected = selectedStatus === status;
          return (
            <Chip
              key={status}
              selected={isSelected}
              onClick={() => setSelectedStatus(status)}
              className="h-9 px-4 text-xs"
            >
              {status}
            </Chip>
          );
        })}
      </div>

      {(selectedStatus === "قرار بازدید" || selectedStatus === "پیگیری") && (
      <div className="border-surface-container bg-surface flex flex-col gap-4 rounded-2xl border p-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <LinearCalendar className="text-on-surface-variant h-5 w-5" />
          <Typography
            as="span"
            variant="label"
            size="medium"
            weight="semibold"
            className="text-on-surface-variant"
          >
            تاریخ و ساعت قرار بازدید
          </Typography>
        </div>

        <div className="relative">
          <TextField
            label="تاریخ قرار بازدید *"
            value={formatJalaliYmdDisplay(visitDate)}
            readOnly
            onClick={() => setIsDatePickerOpen(true)}
            onClear={() => setVisitDate("")}
            trailingSlot={
              visitDate ? undefined : (
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(true)}
                  className="text-on-surface-variant cursor-pointer p-1 transition"
                  title="انتخاب از تقویم"
                >
                  <LinearCalendar className="h-5 w-5" />
                </button>
              )
            }
          />
        </div>

        <SelectField
          placeholder="ساعت قرار بازدید *"
          value={visitTime ? toPersianDigits(visitTime) : undefined}
          onClick={() => setIsTimeSheetOpen(true)}
        />

        <div className="flex items-center justify-between gap-3">
          <Typography
            as="p"
            variant="body"
            size="small"
            weight="regular"
            className="text-on-surface-variant flex-1 text-xs leading-5"
          >
            {selectedStatus === "قرار بازدید" && !hasScheduleChanges
              ? "درصورتی که قرار بازدید را انجام دادید دکمه «بازدید شد» را بفشارید"
              : "برای ذخیره تاریخ و ساعت، دکمه «تایید» را بفشارید"}
          </Typography>

          <Button
            type="button"
            disabled={isSubmitting || !visitDate.trim()}
            onClick={handleVisitedOrSaveClick}
            variant={
              selectedStatus === "پیگیری" || hasScheduleChanges || isVisited
                ? "primary"
                : "secondary"
            }
            size="x-medium"
            radius="medium"
            className="shrink-0"
          >
            {selectedStatus === "قرار بازدید" && !hasScheduleChanges
              ? isVisited
                ? "بازدید شد ✓"
                : "بازدید شد"
              : "تایید"}
          </Button>
        </div>
      </div>
      )}

      {selectedStatus === "انصراف" && (
        <div className="border-surface-container bg-surface flex flex-col rounded-2xl border p-4 shadow-2xs">
          <div className="mb-2 flex items-center gap-2">
            <LinearCancelCircle className="text-on-surface-variant h-6 w-6 shrink-0" />
            <Typography
              as="span"
              variant="label"
              size="large"
              weight="medium"
              className="text-on-surface"
            >
              علت انصراف
            </Typography>
          </div>

          <div className="flex flex-col">
            {cancelReasons.map((reason, index) => {
              const checked = selectedCancelReasonId === reason.id;
              return (
                <div key={reason.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedCancelReasonId(reason.id)}
                    className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent py-4 text-right"
                  >
                    <Typography
                      as="span"
                      variant="label"
                      size="large"
                      weight="medium"
                      className="text-on-surface"
                    >
                      {reason.title}
                    </Typography>
                    <RadioIndicator checked={checked} />
                  </button>
                  {index < cancelReasons.length - 1 ? (
                    <div className="bg-outline h-px w-full" />
                  ) : null}
                </div>
              );
            })}
          </div>

          <Button
            type="button"
            disabled={isSubmitting || selectedCancelReasonId === null}
            onClick={() => {
              if (selectedCancelReasonId !== null) {
                onCancelConfirmed?.(selectedCancelReasonId);
              }
            }}
            variant="primary"
            size="x-medium"
            radius="medium"
            className="mt-2"
            fullWidth
          >
            ثبت انصراف
          </Button>
        </div>
      )}

      <JalaliDatePickerSheet
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        onConfirm={(date) => {
          setVisitDate(toPersianDigits(date));
          setIsDatePickerOpen(false);
        }}
        title="تاریخ قرار بازدید"
        value={visitDate}
      />

      <TimePickerBottomSheet
        isOpen={isTimeSheetOpen}
        onClose={() => setIsTimeSheetOpen(false)}
        onConfirm={(time) => {
          setVisitTime(time);
          setIsTimeSheetOpen(false);
        }}
        title="انتخاب ساعت"
        value={visitTime}
      />
    </section>
  );
}
