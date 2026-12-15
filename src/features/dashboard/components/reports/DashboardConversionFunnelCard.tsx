import { useState } from "react";
import { BottomSheet } from "../../../../shared/components/BottomSheet";
import { RadioIndicator } from "../../../../shared/components/RadioIndicator";
import LinearArrowDown1 from "../../../../shared/icons/LinearArrowDown1";
import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";
import { DashboardChartEmptyState } from "./DashboardChartEmptyState";
import { toPersianNumber } from "../../../../shared/lib/numberUtils";

export interface FunnelStage {
  id: string;
  label: string;
  value?: string;
  count?: number;
  badgeText?: string;
  percentage?: number;
  badgeColor?: string;
  pathD?: string;
  viewBox?: string;
  width?: number;
  height?: number;
  isCheckmark?: boolean;
  checkmarkPath?: string;
  isValueGreen?: boolean;
}

export interface DashboardConversionFunnelCardProps {
  stages?: FunnelStage[];
  isLoading?: boolean;
  period?: "month" | "year";
  onPeriodChange?: (period: "month" | "year") => void;
  conversionRate?: number | null;
  showPeriodSelector?: boolean;
  summaryLabel?: string;
  summaryValue?: string;
  summaryValueClassName?: string;
}

const FUNNEL_STAGE_STYLES = [
  { topWidth: 128, bottomWidth: 116, color: "#0048C4" },
  { topWidth: 110, bottomWidth: 98, color: "#1F5FD1" },
  { topWidth: 92, bottomWidth: 80, color: "#6492E3" },
  { topWidth: 74, bottomWidth: 62, color: "#72B4C2" },
  { topWidth: 56, bottomWidth: 46, color: "#65CE9E" },
  { topWidth: 40, bottomWidth: 32, color: "#15AE67" },
];

const PERIOD_OPTIONS: { value: "month" | "year"; label: string }[] = [
  { value: "month", label: "در ماه" },
  { value: "year", label: "در سال" },
];

function buildTrapezoidPath(topWidth: number, bottomWidth: number, height = 30, radius = 4) {
  const totalWidth = 132;
  const cx = totalWidth / 2;
  const x1 = cx - topWidth / 2;
  const x2 = cx + topWidth / 2;
  const x3 = cx + bottomWidth / 2;
  const x4 = cx - bottomWidth / 2;
  const r = Math.min(radius, (topWidth - bottomWidth) / 2 + 2, height / 3);

  return [
    `M ${x1 + r} 0`,
    `H ${x2 - r}`,
    `Q ${x2} 0 ${x2 - 1} ${r}`,
    `L ${x3 + 1} ${height - r}`,
    `Q ${x3} ${height} ${x3 - r} ${height}`,
    `H ${x4 + r}`,
    `Q ${x4} ${height} ${x4 - 1} ${height - r}`,
    `L ${x1 + 1} ${r}`,
    `Q ${x1} 0 ${x1 + r} 0`,
    "Z",
  ].join(" ");
}

function getStageStyle(index: number, total: number) {
  if (index < FUNNEL_STAGE_STYLES.length) {
    return FUNNEL_STAGE_STYLES[index];
  }
  const last = FUNNEL_STAGE_STYLES[FUNNEL_STAGE_STYLES.length - 1];
  const ratio = total > 1 ? Math.max(0, 1 - index / total) : 0;
  return {
    topWidth: Math.max(36, Math.round(40 + ratio * 20)),
    bottomWidth: Math.max(28, Math.round(32 + ratio * 18)),
    color: last.color,
  };
}

function formatCount(st: FunnelStage): string {
  if (st.count != null && Number.isFinite(st.count)) {
    return toPersianNumber(st.count.toLocaleString("en-US")).replace(/,/g, "٬");
  }
  if (st.value) {
    const parsed = Number(st.value);
    if (Number.isFinite(parsed)) {
      return toPersianNumber(parsed.toLocaleString("en-US")).replace(/,/g, "٬");
    }
    return toPersianNumber(st.value);
  }
  return toPersianNumber(0);
}

function formatBadgePercent(st: FunnelStage): string {
  if (st.badgeText) {
    return toPersianNumber(st.badgeText);
  }
  if (st.percentage != null && Number.isFinite(st.percentage)) {
    const formatted = Number.isInteger(st.percentage)
      ? String(st.percentage)
      : String(Number(st.percentage.toFixed(1))).replace(".", "/");
    return `${toPersianNumber(formatted)}%`;
  }
  return "";
}

export function DashboardConversionFunnelCard({
  stages,
  isLoading = false,
  period,
  onPeriodChange,
  conversionRate,
  showPeriodSelector = true,
  summaryLabel = "نرخ تبدیل آگهی‌ها به معامله موفق",
  summaryValue,
  summaryValueClassName = "text-primary",
}: DashboardConversionFunnelCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<"month" | "year">("month");
  const [isPeriodSheetOpen, setIsPeriodSheetOpen] = useState(false);

  const effectivePeriod = period ?? selectedPeriod;
  const currentStages = stages && stages.length > 0 ? stages : [];

  const handleSelectPeriod = (nextPeriod: "month" | "year") => {
    setSelectedPeriod(nextPeriod);
    setIsPeriodSheetOpen(false);
    onPeriodChange?.(nextPeriod);
  };

  const computedConversionRate = (() => {
    if (conversionRate != null && Number.isFinite(conversionRate)) {
      return Number(conversionRate.toFixed(1));
    }
    if (currentStages.length >= 2) {
      const firstCount = currentStages[0]?.count ?? Number(currentStages[0]?.value ?? 0);
      const lastStage = currentStages[currentStages.length - 1];
      const lastCount = lastStage?.count ?? Number(lastStage?.value ?? 0);
      if (firstCount > 0 && Number.isFinite(lastCount)) {
        return Number(((lastCount / firstCount) * 100).toFixed(1));
      }
    }
    return 0;
  })();

  const formattedConversionRate = toPersianNumber(
    Number.isInteger(computedConversionRate)
      ? String(computedConversionRate)
      : computedConversionRate.toFixed(1),
  );

  return (
    <section className="bg-surface w-full p-4 [direction:rtl]">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Typography
          as="h2"
          variant="title"
          size="small"
          weight="semibold"
          className="text-on-surface font-bold"
        >
          قیف تبدیل آگهی‌ها
        </Typography>

        {showPeriodSelector ? (
          <button
            className="text-on-surface flex cursor-pointer items-center gap-1 rounded-lg border-none bg-transparent px-2 py-1 transition active:scale-95"
            onClick={() => setIsPeriodSheetOpen(true)}
            type="button"
          >
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="medium"
              className="text-on-surface text-xs"
            >
              {effectivePeriod === "year" ? "در سال" : "در ماه"}
            </Typography>
            <LinearArrowDown1 className="text-on-surface h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <div aria-hidden="true" className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 py-1">
              <div className="animate-skeleton h-4 flex-1 rounded-md" />
              <div className="animate-skeleton h-4 w-12 rounded-md" />
              <div className="animate-skeleton h-[30px] w-[128px] rounded-md" />
            </div>
          ))}
          <div className="animate-skeleton mt-2 h-14 w-full rounded-2xl" />
        </div>
      ) : currentStages.length === 0 ? (
        <DashboardChartEmptyState
          title="داده‌ای برای نمایش نرخ تبدیل وجود ندارد"
          description="با پیگیری سرنخ‌ها و ثبت معامله آگهی‌ها، مراحل تبدیل در این بخش تحلیل می‌شوند."
        />
      ) : (
        <>
          <div className="flex flex-col">
            {currentStages.map((st, idx) => {
              const style = getStageStyle(idx, currentStages.length);
              const badgeColor = st.badgeColor || style.color;
              const badgeText = formatBadgePercent(st);
              const displayCount = formatCount(st);
              const isLast = idx === currentStages.length - 1;
              const pathD = buildTrapezoidPath(style.topWidth, style.bottomWidth, 30, 5);

              return (
                <div
                  key={st.id}
                  className={`flex items-center justify-between gap-2 py-1 ${
                    !isLast ? "border-outline/70 border-b border-dashed" : ""
                  }`}
                >
                  {/* Right: Stage Label */}
                  <div className="min-w-0 flex-1 text-right">
                    <Typography
                      as="span"
                      variant="body"
                      size="small"
                      weight="regular"
                      className="text-on-surface-variant block truncate"
                    >
                      {st.label}
                    </Typography>
                  </div>

                  {/* Middle: Count */}
                  <div className="w-16 shrink-0 text-center [direction:ltr]">
                    <Typography
                      as="span"
                      variant="label"
                      size="medium"
                      weight="semibold"
                      className="text-on-surface-variant"
                    >
                      {displayCount}
                    </Typography>
                  </div>

                  {/* Left: Funnel Trapezoid */}
                  <div className="flex w-[132px] shrink-0 items-center justify-center">
                    <div className="relative flex h-[30px] w-[132px] items-center justify-center">
                      <svg
                        width={132}
                        height={30}
                        viewBox="0 0 132 30"
                        className="block overflow-visible"
                      >
                        <path d={pathD} fill={badgeColor} />
                      </svg>
                      <Typography
                        as="span"
                        variant="body"
                        size="small"
                        weight="regular"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center text-white [direction:ltr]"
                      >
                        {badgeText}
                      </Typography>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Summary Box */}
          <div className="border-surface-container-high mt-5 flex items-center justify-between gap-3 rounded-[16px] border px-4 py-4">
            <Typography
              as="span"
              variant="body"
              size="medium"
              weight="medium"
              className="text-on-surface-variant"
            >
              {summaryLabel}
            </Typography>
            <Typography
              as="span"
              variant="label"
              size="large"
              weight="semibold"
              className={`shrink-0 ${summaryValue !== undefined ? "" : "[direction:ltr]"} ${summaryValueClassName}`}
            >
              {summaryValue !== undefined ? summaryValue : `${formattedConversionRate} %`}
            </Typography>
          </div>
        </>
      )}

      <BottomSheet
        ariaLabel="انتخاب بازه زمانی"
        className="rounded-t-[20px]"
        contentClassName="pb-3"
        headerClassName="!mt-3 !px-3 [&_button]:!h-6 [&_button]:!w-6 [&_button]:!min-h-6 [&_button]:!min-w-6 [&_button]:!p-0"
        isOpen={isPeriodSheetOpen}
        onBack={() => setIsPeriodSheetOpen(false)}
        onClose={() => setIsPeriodSheetOpen(false)}
        showBackButton
        showHandle
        showHeaderDivider={false}
        title="انتخاب بازه زمانی"
        titleAlign="right"
        variant="actions"
      >
        <div dir="rtl">
          {PERIOD_OPTIONS.map((option, index) => {
            const isSelected = effectivePeriod === option.value;

            return (
              <div key={option.value}>
                <Button
                  unstyled
                  aria-pressed={isSelected}
                  className="bg-surface text-on-surface focus-visible:ring-primary/40 flex w-full items-center justify-between gap-3 px-3 py-[26px] text-right transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
                  onClick={() => handleSelectPeriod(option.value)}
                  tabIndex={isPeriodSheetOpen ? 0 : -1}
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
    </section>
  );
}
