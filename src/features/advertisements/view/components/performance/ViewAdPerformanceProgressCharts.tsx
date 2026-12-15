import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { BottomSheet } from "../../../../../shared/components/BottomSheet";
import { Button } from "../../../../../shared/ui/Button";
import { Chip } from "../../../../../shared/ui/Chip";
import { Typography } from "../../../../../shared/ui/Typography";
import LinearAnalytics from "../../../../../shared/icons/LinearAnalytics";
import LinearArrowLeft1 from "../../../../../shared/icons/LinearArrowLeft1";
import LinearArrowRight1 from "../../../../../shared/icons/LinearArrowRight1";
import LinearInfoCircle from "../../../../../shared/icons/LinearInfoCircle";
import { toPersianNumber } from "../../../../../shared/lib/numberUtils";
import { useAdPerformanceChartsQuery } from "../../api/adPerformanceApi";
import {
  PERFORMANCE_METRICS,
  type PerformanceDayData,
  type PerformanceMetricKey,
} from "./viewAdPerformanceData";
import { renderChartTooltip } from "./ViewAdPerformanceChartTooltip";

export function ViewAdPerformanceProgressCharts({
  adId,
  className = "",
}: {
  adId?: string | number;
  className?: string;
}) {
  const [activeKey, setActiveKey] = useState<PerformanceMetricKey>("views");
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number>(5);
  const [isOpen, setIsOpen] = useState(false);

  const { data: chartData, isLoading } = useAdPerformanceChartsQuery(adId, activeKey, weekOffset);

  const activeMetric =
    PERFORMANCE_METRICS.find((m) => m.key === activeKey) ?? PERFORMANCE_METRICS[0];
  const days = (chartData?.days ?? []).map((d) => {
    const day = d as PerformanceDayData;
    let displayName: string;
    if (day.date) {
      try {
        displayName = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(day.date));
      } catch {
        displayName = day.date;
      }
    } else {
      displayName = day.full_name || "";
    }

    return {
      ...d,
      displayName,
    };
  });
  const selectedDay = days[selectedIndex] ?? days[5];
  const maxDayValue = days.reduce((max, day) => Math.max(max, day.value), 0);
  const yStep = maxDayValue <= 4 ? 1 : Math.ceil(maxDayValue / 4);
  const yMax = yStep * 4;
  const yTicks = [0, yStep, yStep * 2, yStep * 3, yMax];
  const tooltipText = selectedDay ? toPersianNumber(selectedDay.value) : "";
  const totalValueText = chartData
    ? toPersianNumber(chartData.total_metric_value)
    : activeMetric.defaultTotal;

  return (
    <section className={`bg-surface w-full p-4 [direction:rtl] ${className}`}>
      <Typography
        as="h3"
        variant="title"
        size="medium"
        weight="semibold"
        className="text-on-surface"
      >
        نمودارهای پیشرفت
      </Typography>

      <div className="mt-3 flex scrollbar-none items-center gap-2 overflow-x-auto pb-1">
        {PERFORMANCE_METRICS.map((m) => (
          <Chip
            key={m.key}
            selected={activeKey === m.key}
            onClick={() => {
              setActiveKey(m.key);
              setSelectedIndex(5);
            }}
            className="shrink-0 justify-center"
          >
            <Typography as="span" variant="label" size="medium" weight="medium">
              {m.chipLabel}
            </Typography>
          </Chip>
        ))}
      </div>

      <div className="border-surface-container bg-surface mt-4 rounded-2xl border p-4 shadow-2xs">
        <div className="flex h-10 items-center justify-between [direction:rtl]">
          <div className="inline-flex items-center gap-2">
            <LinearAnalytics className="text-on-surface-variant h-6 w-6" />
            <Typography
              as="h4"
              variant="title"
              size="small"
              weight="semibold"
              className="text-on-surface"
            >
              {activeMetric.chartTitle}
            </Typography>
            <button
              aria-label={`توضیحات ${activeMetric.chartTitle}`}
              className="text-on-surface-variant grid h-5 w-5 cursor-pointer place-items-center rounded-full"
              onClick={() => setIsOpen(true)}
              type="button"
            >
              <LinearInfoCircle className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 [direction:ltr]">
            <Button
              unstyled
              aria-label="بازه قبلی (هفته قبل)"
              className="text-on-surface-variant grid h-9 w-9 cursor-pointer place-items-center"
              onClick={() => setWeekOffset((p) => p + 1)}
              type="button"
            >
              <LinearArrowLeft1 className="h-5 w-5" />
            </Button>
            <Button
              unstyled
              aria-label="بازه بعدی (هفته بعد)"
              disabled={weekOffset <= 0}
              className={`grid h-9 w-9 place-items-center ${
                weekOffset <= 0
                  ? "text-on-surface-variant-low cursor-not-allowed opacity-30"
                  : "text-on-surface-variant cursor-pointer"
              }`}
              onClick={() => setWeekOffset((p) => Math.max(0, p - 1))}
              type="button"
            >
              <LinearArrowRight1 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 [direction:rtl]">
          <Typography
            as="span"
            variant="body"
            size="small"
            weight="regular"
            className="text-on-surface-variant"
          >
            {activeMetric.summaryLabel}
          </Typography>
          <strong className="text-primary text-base font-bold">{totalValueText}</strong>
        </div>

        <div className="mt-2 h-[185px] [direction:ltr]">
          {isLoading && !chartData ? (
            <div className="bg-surface-container h-full w-full animate-pulse rounded-xl" />
          ) : (
            <ResponsiveContainer height="100%" width="100%" minWidth={0}>
              <BarChart
                barCategoryGap={16}
                data={days}
                margin={{ bottom: 0, left: 0, right: 0, top: 32 }}
              >
                <CartesianGrid stroke="var(--on-surface-variant-low)" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  axisLine={{ stroke: "var(--on-surface-variant-low)" }}
                  dataKey="displayName"
                  height={28}
                  interval={0}
                  tick={{ fill: "var(--on-surface-variant)", fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  domain={[0, yMax]}
                  tick={{ fill: "var(--on-surface-variant-low)", fontSize: 11 }}
                  tickFormatter={(val) =>
                    val === 0
                      ? "۰"
                      : val >= 1000
                        ? `${toPersianNumber(Number((val / 1000).toFixed(1)))} k`
                        : toPersianNumber(val)
                  }
                  tickLine={false}
                  ticks={yTicks}
                  width={30}
                />
                <Bar
                  dataKey="value"
                  fill="#11A366"
                  maxBarSize={8}
                  onClick={(_, index) => setSelectedIndex(index)}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={400}
                  animationEasing="ease-in-out"
                >
                  {days.map((_, index) => (
                    <Cell
                      cursor="pointer"
                      fill="#11A366"
                      key={index}
                      onClick={() => setSelectedIndex(index)}
                    />
                  ))}
                  <LabelList
                    content={(props) =>
                      renderChartTooltip(selectedIndex, tooltipText, props as Record<string, unknown>)
                    }
                    dataKey="value"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <BottomSheet
        ariaLabel={activeMetric.infoTitle}
        contentClassName="px-5 pb-6 pt-2"
        heightClassName="min-h-[200px] h-auto"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        panelPaddingClassName="pt-3"
        showBackButton={false}
        title={activeMetric.infoTitle}
      >
        <Typography
          as="p"
          variant="body"
          size="medium"
          weight="regular"
          className="text-on-surface-variant text-sm leading-7"
        >
          {activeMetric.infoDesc}
        </Typography>
      </BottomSheet>
    </section>
  );
}

export default ViewAdPerformanceProgressCharts;
