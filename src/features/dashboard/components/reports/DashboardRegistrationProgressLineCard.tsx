import { useState, useRef, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Typography } from "../../../../shared/ui/Typography";
import { DashboardChartEmptyState } from "./DashboardChartEmptyState";
import LinearArrowDown1 from "../../../../shared/icons/LinearArrowDown1";
import LinearArrowLeft1 from "../../../../shared/icons/LinearArrowLeft1";
import LinearArrowRight1 from "../../../../shared/icons/LinearArrowRight1";
import LinearChartDown from "../../../../shared/icons/LinearChartDown";
import LinearChartUp from "../../../../shared/icons/LinearChartUp";
import LinearTick from "../../../../shared/icons/LinearTick";
import { toPersianNumber } from "../../../../shared/lib/numberUtils";

interface ProgressPoint {
  month: string;
  ads: number;
}

export interface DashboardRegistrationProgressLineCardProps {
  data?: ProgressPoint[];
  period?: "month" | "year";
  periodLabel?: string;
  growthText?: string;
  onPeriodChange?: (period: "month" | "year") => void;
}

export function DashboardRegistrationProgressLineCard({
  data,
  period,
  periodLabel,
  growthText,
  onPeriodChange,
}: DashboardRegistrationProgressLineCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<"month" | "year">("year");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const chartScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const effectivePeriod = period
    ? period
    : periodLabel
      ? periodLabel.includes("ماه")
        ? "month"
        : "year"
      : selectedPeriod;

  const dataset = data && data.length > 0 ? data : [];

  const checkScroll = () => {
    const el = chartScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = chartScrollRef.current;
    if (!el) return;
    const timeout = setTimeout(checkScroll, 100);
    return () => clearTimeout(timeout);
  }, [dataset, effectivePeriod]);

  const handleScrollSmooth = (direction: "prev" | "next") => {
    const el = chartScrollRef.current;
    if (!el) return;
    const delta = direction === "next" ? 140 : -140;
    el.scrollBy({ left: delta, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  const handleSelectPeriod = (nextPeriod: "month" | "year") => {
    setSelectedPeriod(nextPeriod);
    setIsDropdownOpen(false);
    onPeriodChange?.(nextPeriod);
    if (chartScrollRef.current) {
      chartScrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  };

  const isPositive = !growthText?.includes("کاهش");
  const percentMatch = growthText?.match(/(\d+)/);
  const percentValue = percentMatch ? toPersianNumber(percentMatch[1]) : null;
  const statusText = isPositive ? "افزایش ثبت" : "کاهش ثبت";
  const ChartIcon = isPositive ? LinearChartUp : LinearChartDown;

  const needsScroll = dataset.length > (effectivePeriod === "month" ? 4 : 6);
  const itemWidth = effectivePeriod === "month" ? 64 : 48;
  const contentWidth = needsScroll ? Math.max(340, dataset.length * itemWidth) : "100%";
  const maxAds = dataset.reduce((max, item) => Math.max(max, item.ads), 0);
  const yStep = maxAds <= 5 ? 1 : Math.ceil(maxAds / 5);
  const yMax = yStep * 5;
  const yTicks = [0, yStep, yStep * 2, yStep * 3, yStep * 4, yMax];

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
          روند ثبت آگهی
        </Typography>

        {/* Period Dropdown - Without border */}
        <div className="relative">
          <button
            className="text-on-surface flex cursor-pointer items-center gap-1 rounded-lg border-none bg-transparent px-2 py-1 transition active:scale-95"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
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

          {isDropdownOpen && (
            <div className="border-outline bg-surface absolute top-full left-0 z-30 mt-1 min-w-[110px] rounded-lg border py-1 shadow-md">
              <button
                className={`flex w-full cursor-pointer items-center justify-between border-none px-3 py-2 text-right text-xs transition ${
                  effectivePeriod === "year"
                    ? "text-primary bg-primary/5 font-bold"
                    : "text-on-surface-variant bg-transparent"
                }`}
                onClick={() => handleSelectPeriod("year")}
                type="button"
              >
                <span>در سال</span>
                {effectivePeriod === "year" && <LinearTick className="text-primary h-3.5 w-3.5" />}
              </button>
              <button
                className={`flex w-full cursor-pointer items-center justify-between border-none px-3 py-2 text-right text-xs transition ${
                  effectivePeriod === "month"
                    ? "text-primary bg-primary/5 font-bold"
                    : "text-on-surface-variant bg-transparent"
                }`}
                onClick={() => handleSelectPeriod("month")}
                type="button"
              >
                <span>در ماه</span>
                {effectivePeriod === "month" && <LinearTick className="text-primary h-3.5 w-3.5" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-metric: Icon first, then Percent (only if not null), then trend text */}
      {growthText && dataset.length > 0 && (
        <div className="mt-2 flex items-center gap-1.5">
          <ChartIcon
            className={`h-4 w-4 shrink-0 ${isPositive ? "text-tertiary" : "text-error"}`}
          />
          {percentValue !== null && (
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="semibold"
              className={
                isPositive ? "text-tertiary text-xs font-bold" : "text-error text-xs font-bold"
              }
            >
              {percentValue}٪
            </Typography>
          )}
          <Typography
            as="span"
            variant="label"
            size="small"
            weight="medium"
            className="text-on-surface-variant text-xs"
          >
            {statusText}
          </Typography>
        </div>
      )}

      {/* Smooth shift arrows row */}
      {needsScroll && (
        <div className="mt-2 flex items-center justify-between px-1">
          <button
            aria-label="قبلی"
            className={`cursor-pointer border-none bg-transparent p-0 transition ${
              canScrollLeft
                ? "text-on-surface active:scale-90"
                : "text-outline cursor-not-allowed opacity-20"
            }`}
            disabled={!canScrollLeft}
            onClick={() => handleScrollSmooth("prev")}
            type="button"
          >
            <LinearArrowRight1 className="h-4 w-4" />
          </button>

          <button
            aria-label="بعدی"
            className={`cursor-pointer border-none bg-transparent p-0 transition ${
              canScrollRight
                ? "text-on-surface active:scale-90"
                : "text-outline cursor-not-allowed opacity-20"
            }`}
            disabled={!canScrollRight}
            onClick={() => handleScrollSmooth("next")}
            type="button"
          >
            <LinearArrowLeft1 className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Line Chart or Empty State */}
      {dataset.length === 0 ? (
        <DashboardChartEmptyState
          title="داده‌ای برای نمایش روند ثبت آگهی وجود ندارد"
          description="با ثبت آگهی‌های جدید، روند تغییرات ماهانه در این نمودار قرار می‌گیرد."
        />
      ) : (
        <div
          ref={chartScrollRef}
          onScroll={checkScroll}
          className="mt-1 h-56 w-full scrollbar-none overflow-x-auto scroll-smooth [direction:ltr]"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div style={{ width: contentWidth, height: "100%", minWidth: 0 }}>
            <ResponsiveContainer height="100%" width="100%" minWidth={0}>
              <LineChart
                data={dataset}
                margin={{
                  top: 15,
                  right: 15,
                  left: -25,
                  bottom: effectivePeriod === "month" ? 10 : 25,
                }}
              >
                <CartesianGrid
                  stroke="var(--outline, #EBEBEB)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  angle={effectivePeriod === "month" ? 0 : -90}
                  axisLine={false}
                  dataKey="month"
                  dy={effectivePeriod === "month" ? 6 : 14}
                  height={effectivePeriod === "month" ? 30 : 45}
                  interval={0}
                  textAnchor={effectivePeriod === "month" ? "middle" : "end"}
                  tick={{ fontSize: 9, fill: "var(--on-surface-variant, #808080)" }}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  domain={[0, yMax]}
                  tick={{ fontSize: 9, fill: "var(--on-surface-variant, #808080)" }}
                  tickFormatter={(v) => toPersianNumber(v)}
                  tickLine={false}
                  ticks={yTicks}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-[6px] bg-[#333333] px-2 py-1 text-center shadow-md [direction:rtl]">
                          <span className="text-[10px] font-bold text-white">
                            {toPersianNumber(payload[0].value)} آگهی
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  dataKey="ads"
                  dot={{ r: 3.5, fill: "#ffffff", stroke: "#0048C4", strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: "#0048C4", stroke: "#ffffff", strokeWidth: 2 }}
                  stroke="#0048C4"
                  strokeWidth={2.5}
                  type="monotone"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
