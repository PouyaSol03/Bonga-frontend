import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Typography } from "../../../../shared/ui/Typography";
import { DashboardChartEmptyState } from "./DashboardChartEmptyState";
import { DashboardPeriodBottomSheet } from "./DashboardPeriodBottomSheet";
import LinearArrowDown1 from "../../../../shared/icons/LinearArrowDown1";
import { toPersianNumber } from "../../../../shared/lib/numberUtils";
import type { DashboardRole } from "../DashboardQuickAccessGrid";

interface SliceData {
  name: string;
  value: number;
  percentage?: number | null;
  color: string;
}

export interface DashboardPublishedAdsPieCardProps {
  role?: DashboardRole;
  title?: string;
  totalCount?: number;
  data?: SliceData[];
  period?: "month" | "year";
  periodLabel?: string;
  isLoading?: boolean;
  onPeriodChange?: (period: "month" | "year") => void;
}

export function DashboardPublishedAdsPieCard({
  role = "REAL_ESTATE_CONSULTANT",
  title,
  totalCount,
  data,
  period,
  periodLabel,
  isLoading = false,
  onPeriodChange,
}: DashboardPublishedAdsPieCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<"month" | "year">("month");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isManager = role === "REAL_ESTATE_MANAGER";
  const displayTitle = title ?? (isManager ? "آگهی منتشر شده در آژانس" : "آگهی منتشر شده");

  const effectivePeriod = period
    ? period
    : periodLabel
      ? periodLabel.includes("سال")
        ? "year"
        : "month"
      : selectedPeriod;

  const rawData = data && data.length > 0 ? data : [];

  const currentData: SliceData[] = (() => {
    if (rawData.length <= 2) return rawData;

    const sorted = [...rawData].sort((a, b) => (b.value || 0) - (a.value || 0));
    const topTwo = sorted.slice(0, 2);
    const rest = sorted.slice(2);
    const otherValue = rest.reduce((acc, item) => acc + (item.value || 0), 0);
    const hasAllPercentages = rest.every((item) => item.percentage != null);
    const otherPercentage = hasAllPercentages
      ? rest.reduce((acc, item) => acc + (item.percentage ?? 0), 0)
      : undefined;

    return [
      ...topTwo,
      {
        name: "سایر",
        value: otherValue,
        percentage: otherPercentage,
        color: rest[0]?.color || "#A9B8EA",
      },
    ];
  })();

  const currentTotal =
    totalCount !== undefined
      ? totalCount
      : rawData.reduce((acc, curr) => acc + (curr.value || 0), 0);

  const handleSelectPeriod = (nextPeriod: "month" | "year") => {
    setSelectedPeriod(nextPeriod);
    setIsDropdownOpen(false);
    onPeriodChange?.(nextPeriod);
  };

  return (
    <section className="bg-surface w-full p-4 [direction:rtl]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Typography
          as="h2"
          variant="title"
          size="small"
          weight="semibold"
          className="text-on-surface font-bold"
        >
          {displayTitle}
        </Typography>

        {/* Period Selector BottomSheet Trigger */}
        <button
          className="text-on-surface flex cursor-pointer items-center gap-1 rounded-lg border-none bg-transparent px-2 py-1 transition active:scale-95"
          onClick={() => setIsDropdownOpen(true)}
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
      </div>

      {isLoading ? (
        <div aria-hidden="true">
          <div className="mt-3 flex items-baseline gap-2">
            <div className="animate-skeleton h-6 w-12 rounded-md" />
            <div className="animate-skeleton h-4 w-24 rounded-md" />
          </div>
          <div className="mt-4 flex h-44 items-center justify-center">
            <div className="animate-skeleton h-[148px] w-[148px] rounded-full" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 pt-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <div className="animate-skeleton h-3.5 w-16 rounded-md" />
                <div className="animate-skeleton h-5 w-10 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Counter */}
          <div className="mt-3 flex items-baseline gap-2">
            <Typography
              as="span"
              variant="title"
              size="medium"
              weight="semibold"
              className="text-primary"
            >
              {toPersianNumber(currentTotal)}
            </Typography>
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="medium"
              className="text-on-surface-variant text-xs"
            >
              آگهی ثبت شده
            </Typography>
          </div>

          {currentData.length === 0 ? (
            <DashboardChartEmptyState
              title="داده‌ای برای نمایش توزیع آگهی‌ها وجود ندارد"
              description="با انتشار آگهی‌ها در دسته‌بندی‌های مختلف، نمودار دایره‌ای فعال می‌شود."
            />
          ) : (
            <>
              {/* Pie Chart */}
              <div className="relative mt-2 h-44 w-full min-w-0">
                <ResponsiveContainer height="100%" width="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      cx="50%"
                      cy="50%"
                      data={currentData}
                      dataKey="value"
                      innerRadius={0}
                      isAnimationActive={false}
                      outerRadius={74}
                      stroke="none"
                      strokeWidth={0}
                    >
                      {currentData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend - Exact 3-column RTL layout */}
              <div className="mt-2 grid grid-cols-3 gap-2 pt-3 text-center">
                {currentData.map((item) => {
                  const percent =
                    item.percentage != null
                      ? item.percentage
                      : currentTotal > 0
                        ? Math.round((item.value / currentTotal) * 100)
                        : null;

                  return (
                    <div key={item.name} className="flex flex-col items-center">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <Typography
                          as="span"
                          variant="label"
                          size="small"
                          weight="medium"
                          className="text-on-surface-variant text-[11px]"
                        >
                          {item.name}
                        </Typography>
                      </div>
                      <Typography
                        as="span"
                        variant="title"
                        size="medium"
                        weight="semibold"
                        className="text-on-surface mt-1"
                      >
                        {percent !== null
                          ? `${toPersianNumber(percent)}٪`
                          : toPersianNumber(item.value)}
                      </Typography>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}

      <DashboardPeriodBottomSheet
        isOpen={isDropdownOpen}
        onClose={() => setIsDropdownOpen(false)}
        onSelect={handleSelectPeriod}
        selectedPeriod={effectivePeriod}
      />
    </section>
  );
}
