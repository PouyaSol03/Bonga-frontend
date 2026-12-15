import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "./BottomSheet";
import { Button } from "../ui/Button";
import { Typography } from "../ui/Typography";
import { toPersianNumber } from "../lib/numberUtils";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const ITEM_HEIGHT = 48;

function parseTimeValue(value?: string): { hour: number; minute: number } {
  if (!value) return { hour: 18, minute: 0 };
  const normalized = value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const [hRaw, mRaw] = normalized.split(":");
  const h = Number.parseInt(hRaw ?? "", 10);
  const m = Number.parseInt(mRaw ?? "", 10);
  return {
    hour: Number.isFinite(h) && h >= 0 && h <= 23 ? h : 18,
    minute: Number.isFinite(m) && m >= 0 && m <= 59 ? m : 0,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function WheelColumn({
  values,
  selectedValue,
  onChange,
  isOpen,
  ariaLabel,
}: {
  values: number[];
  selectedValue: number;
  onChange: (value: number) => void;
  isOpen: boolean;
  ariaLabel: string;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const index = values.indexOf(selectedValue);
    if (index >= 0) {
      listRef.current.scrollTop = index * ITEM_HEIGHT;
    }
  }, [isOpen, values]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(values.length - 1, idx));
    if (values[clamped] !== selectedValue) {
      onChange(values[clamped]);
    }
  };

  const handleSelectItem = (val: number, index: number) => {
    onChange(val);
    listRef.current?.scrollTo({
      top: index * ITEM_HEIGHT,
      behavior: "smooth",
    });
  };

  return (
    <div
      ref={listRef}
      aria-label={ariaLabel}
      onScroll={handleScroll}
      className="scrollbar-none relative z-10 h-[240px] w-16 overflow-y-auto snap-y snap-mandatory"
    >
      <div className="py-[96px]">
        {values.map((val, index) => {
          const distance = Math.abs(val - selectedValue);
          const isSelected = distance === 0;
          const isNear = distance === 1;

          return (
            <button
              key={val}
              type="button"
              onClick={() => handleSelectItem(val, index)}
              className="flex h-12 w-full cursor-pointer snap-center items-center justify-center border-none bg-transparent transition-all duration-150 select-none"
            >
              {isSelected ? (
                <Typography
                  as="span"
                  variant="headline"
                  size="large"
                  className="text-on-surface font-normal"
                >
                  {toPersianNumber(pad2(val))}
                </Typography>
              ) : (
                <Typography
                  as="span"
                  variant="label"
                  size="large"
                  weight="medium"
                  className={isNear ? "text-on-surface-variant/55" : "text-on-surface-variant/25"}
                >
                  {toPersianNumber(pad2(val))}
                </Typography>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface TimePickerBottomSheetProps {
  isOpen: boolean;
  value?: string;
  title?: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
}

export function TimePickerBottomSheet({
  isOpen,
  value,
  title = "انتخاب ساعت",
  onClose,
  onConfirm,
}: TimePickerBottomSheetProps) {
  const [draftHour, setDraftHour] = useState(() => parseTimeValue(value).hour);
  const [draftMinute, setDraftMinute] = useState(() => parseTimeValue(value).minute);

  useEffect(() => {
    if (!isOpen) return;
    const parsed = parseTimeValue(value);
    setDraftHour(parsed.hour);
    setDraftMinute(parsed.minute);
  }, [isOpen, value]);

  return (
    <BottomSheet
      ariaLabel={title}
      className="rounded-t-[20px]"
      contentClassName="px-4 pt-2 pb-5"
      handleClassName="h-1 w-[42px] rounded-full bg-outline"
      headerButtonAriaLabel="بازگشت"
      headerClassName="!mt-3 !px-3 [&_button]:!h-6 [&_button]:!w-6 [&_button]:!min-h-6 [&_button]:!min-w-6 [&_button]:!p-0"
      heightClassName="h-auto"
      isOpen={isOpen}
      onBack={onClose}
      onClose={onClose}
      panelPaddingClassName="pt-3"
      showBackButton
      showHandle
      showHeader
      showHeaderDivider={false}
      title={title}
      titleAlign="right"
    >
      <div dir="rtl">
        {/* Wheel Picker Container */}
        <div className="relative my-2 flex h-[240px] w-full items-center justify-center">
          {/* Center highlight pill */}
          <div
            aria-hidden="true"
            className="bg-primary/8 pointer-events-none absolute inset-x-0 top-1/2 z-0 h-12 -translate-y-1/2 rounded-xl"
          />

          {/* RTL Row: Right = دقیقه + Minute wheel, Center = :, Left = Hour wheel + ساعت */}
          <div className="relative z-10 flex w-full items-center justify-between px-4">
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="medium"
              className="text-primary w-12 shrink-0 text-right"
            >
              دقیقه
            </Typography>

            <WheelColumn
              ariaLabel="انتخاب دقیقه"
              isOpen={isOpen}
              onChange={setDraftMinute}
              selectedValue={draftMinute}
              values={MINUTES}
            />

            <span
              aria-hidden="true"
              className="text-on-surface shrink-0 text-xl leading-none font-semibold select-none"
            >
              :
            </span>

            <WheelColumn
              ariaLabel="انتخاب ساعت"
              isOpen={isOpen}
              onChange={setDraftHour}
              selectedValue={draftHour}
              values={HOURS}
            />

            <Typography
              as="span"
              variant="label"
              size="small"
              weight="medium"
              className="text-primary w-12 shrink-0 text-left"
            >
              ساعت
            </Typography>
          </div>
        </div>

        {/* Action Buttons: Right = لغو, Left = تایید */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            fullWidth
            onClick={onClose}
            radius="medium"
            size="x-medium"
            type="button"
            variant="secondary"
          >
            لغو
          </Button>
          <Button
            fullWidth
            onClick={() => onConfirm(`${pad2(draftHour)}:${pad2(draftMinute)}`)}
            radius="medium"
            size="x-medium"
            type="button"
            variant="primary"
          >
            تایید
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
