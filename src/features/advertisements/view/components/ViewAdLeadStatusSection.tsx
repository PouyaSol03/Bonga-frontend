import { useState } from "react";
import {
  formatJalaliYmdDisplay,
  getTodayJalaliYmd,
} from "../../../../shared/lib/jalaliDateFormat";
import { Typography } from "../../../../shared/ui/Typography";
import { Chip } from "../../../../shared/ui/Chip";
import { TextField } from "../../../../shared/ui/TextField";
import { SelectField } from "../../../../shared/ui/SelectField";
import { Button } from "../../../../shared/ui/Button";
import { BottomSheet, BottomSheetActionList } from "../../../../shared/components/BottomSheet";
import { JalaliDatePickerSheet } from "../../../advertisements/create/steps/project/JalaliDatePickerSheet";
import { toPersianNumber as toPersianDigits } from "../../../../shared/lib/numberUtils";
import LinearCalendar from "../../../../shared/icons/LinearCalendar";

const STATUS_OPTIONS = ["قرار بازدید", "پیگیری", "انصراف"] as const;

const TIME_OPTIONS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

interface ViewAdLeadStatusSectionProps {
  initialStatus?: string;
  onVisitConfirmed?: (date: string, time: string) => void;
}

export function ViewAdLeadStatusSection({
  initialStatus = "",
  onVisitConfirmed,
}: ViewAdLeadStatusSectionProps) {
  const normalizedInitialStatus = initialStatus === "بازدید" ? "قرار بازدید" : initialStatus;
  const initialValid = STATUS_OPTIONS.includes(
    normalizedInitialStatus as (typeof STATUS_OPTIONS)[number]
  )
    ? normalizedInitialStatus
    : "";
  const [selectedStatus, setSelectedStatus] = useState<string>(initialValid);
  const [visitDate, setVisitDate] = useState(getTodayJalaliYmd);
  const [visitTime, setVisitTime] = useState("18:00");
  const [isVisited, setIsVisited] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);

  const handleVisitedClick = () => {
    if (isVisited) return;
    setIsVisited(true);
    onVisitConfirmed?.(visitDate, toPersianDigits(visitTime));
  };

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
              <button
                type="button"
                onClick={() => setIsDatePickerOpen(true)}
                className="text-on-surface-variant cursor-pointer p-1 transition"
                title="انتخاب از تقویم"
              >
                <LinearCalendar className="h-5 w-5" />
              </button>
            }
          />
        </div>

        <SelectField
          placeholder="ساعت قرار بازدید *"
          value={visitTime ? toPersianDigits(visitTime) : undefined}
          onClick={() => setIsTimeSheetOpen(true)}
        />

        <div className="flex items-center justify-between gap-3 pt-1">
          <Typography
            as="p"
            variant="body"
            size="small"
            weight="regular"
            className="text-on-surface-variant flex-1 text-xs leading-5"
          >
            درصورتی که قرار بازدید را انجام دادید دکمه «بازدید شد» را بفشارید
          </Typography>

          <Button
            type="button"
            onClick={handleVisitedClick}
            variant={isVisited ? "primary" : "secondary"}
            size="x-medium"
            radius="medium"
            className="shrink-0"
          >
            {isVisited ? "بازدید شد ✓" : "بازدید شد"}
          </Button>
        </div>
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

      <BottomSheet
        ariaLabel="ساعت قرار بازدید"
        className="rounded-t-[14px]"
        contentClassName="pt-0 pb-4"
        handleClassName="h-1 w-[42px] rounded-full bg-outline"
        heightClassName="h-auto max-h-[50svh]"
        maxHeight="50svh"
        isOpen={isTimeSheetOpen}
        headerButtonAriaLabel="بازگشت"
        onBack={() => setIsTimeSheetOpen(false)}
        onClose={() => setIsTimeSheetOpen(false)}
        panelPaddingClassName="pt-3"
        showBackButton
        showHandle
        showHeader
        showHeaderDivider={false}
        title="ساعت قرار بازدید"
        titleAlign="right"
      >
        <div className="px-2" dir="rtl">
          <BottomSheetActionList
            align="right"
            isOpen={isTimeSheetOpen}
            items={TIME_OPTIONS.map((time) => ({
              id: time,
              title: toPersianDigits(time),
            }))}
            itemClassName="h-12 text-sm font-normal leading-5"
            onSelect={(item) => {
              setVisitTime(item.id);
              setIsTimeSheetOpen(false);
            }}
            selectedId={visitTime}
            showCheckIcon
            showDividers={false}
          />
        </div>
      </BottomSheet>
    </section>
  );
}
