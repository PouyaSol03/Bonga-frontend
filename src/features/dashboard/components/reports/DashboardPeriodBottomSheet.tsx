import { BottomSheet } from "../../../../shared/components/BottomSheet";
import { RadioIndicator } from "../../../../shared/components/RadioIndicator";
import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";

export type DashboardPeriodOption = "month" | "year";

const PERIOD_OPTIONS: { value: DashboardPeriodOption; label: string }[] = [
  { value: "month", label: "در ماه" },
  { value: "year", label: "در سال" },
];

interface DashboardPeriodBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (period: DashboardPeriodOption) => void;
  selectedPeriod: DashboardPeriodOption;
  title?: string;
}

export function DashboardPeriodBottomSheet({
  isOpen,
  onClose,
  onSelect,
  selectedPeriod,
  title = "انتخاب بازه زمانی",
}: DashboardPeriodBottomSheetProps) {
  return (
    <BottomSheet
      ariaLabel={title}
      className="rounded-t-[20px]"
      contentClassName="pb-3"
      headerClassName="!mt-3 !px-3 [&_button]:!h-6 [&_button]:!w-6 [&_button]:!min-h-6 [&_button]:!min-w-6 [&_button]:!p-0"
      isOpen={isOpen}
      onBack={onClose}
      onClose={onClose}
      showBackButton
      showHandle
      showHeaderDivider={false}
      title={title}
      titleAlign="right"
      variant="actions"
    >
      <div dir="rtl">
        {PERIOD_OPTIONS.map((option, index) => {
          const isSelected = selectedPeriod === option.value;

          return (
            <div key={option.value}>
              <Button
                unstyled
                aria-pressed={isSelected}
                className="bg-surface text-on-surface focus-visible:ring-primary/40 flex w-full items-center justify-between gap-3 px-3 py-[26px] text-right transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
                onClick={() => onSelect(option.value)}
                tabIndex={isOpen ? 0 : -1}
                type="button"
              >
                <Typography
                  as="span"
                  variant="label"
                  size="large"
                  weight="medium"
                  className="text-on-surface"
                >
                  {option.label}
                </Typography>
                <RadioIndicator checked={isSelected} className="shrink-0" />
              </Button>

              {index < PERIOD_OPTIONS.length - 1 ? (
                <div className="px-3">
                  <div className="bg-outline h-px" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </BottomSheet>
  );
}
