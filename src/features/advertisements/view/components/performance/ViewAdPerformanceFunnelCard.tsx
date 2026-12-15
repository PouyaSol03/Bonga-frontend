import {
  DashboardConversionFunnelCard,
  type FunnelStage,
} from "../../../../dashboard/components/reports/DashboardConversionFunnelCard";
import { useAdPerformanceFunnelQuery } from "../../api/adPerformanceApi";

const PERFORMANCE_FUNNEL_STAGES: FunnelStage[] = [
  {
    id: "stage-1",
    label: "بازدید از آگهی",
    badgeText: "100%",
    percentage: 100,
    count: 1245,
  },
  {
    id: "stage-2",
    label: "سرنخ‌های دریافتی",
    badgeText: "۶.۶%",
    percentage: 6.6,
    count: 82,
  },
  {
    id: "stage-3",
    label: "در حال پیگیری",
    badgeText: "۴۵%",
    percentage: 45,
    count: 37,
  },
  {
    id: "stage-4",
    label: "قرار بازدید برنامه‌ریزی شده",
    badgeText: "۳۲%",
    percentage: 32,
    count: 12,
  },
  {
    id: "stage-5",
    label: "قرار بازدید انجام شده",
    badgeText: "۶۶%",
    percentage: 66,
    count: 8,
  },
];

function normalizeFunnelStageLabel(label: string): string {
  if (label === "بازدید آگهی") return "بازدید از آگهی";
  if (label === "سرنخ‌ها") return "سرنخ‌های دریافتی";
  if (label === "بازدید برنامه‌ریزی شده") return "قرار بازدید برنامه‌ریزی شده";
  if (label === "بازدید انجام شده") return "قرار بازدید انجام شده";
  return label;
}

export function ViewAdPerformanceFunnelCard({
  adId,
  stages,
  isLoading = false,
}: {
  adId?: string | number;
  stages?: FunnelStage[];
  isLoading?: boolean;
}) {
  const { data: serverFunnel, isLoading: isQueryLoading } = useAdPerformanceFunnelQuery(adId);

  const serverStages = serverFunnel?.stages ?? [];
  const finalStage = serverStages.find((s) => Boolean(s.is_final));
  const nonFinalServerStages = serverStages.filter((s) => !s.is_final);

  const resolvedStages: FunnelStage[] = stages
    ? stages.filter((s) => !s.isCheckmark)
    : nonFinalServerStages.length > 0
      ? nonFinalServerStages.map((s) => ({
          id: s.id,
          label: normalizeFunnelStageLabel(s.label),
          badgeText: `${s.percentage}%`,
          percentage: s.percentage,
          value: s.value,
        }))
      : PERFORMANCE_FUNNEL_STAGES;

  const dealResultValue = finalStage?.value?.trim() || "نامشخص";
  const isDealSuccess =
    !dealResultValue.includes("ناموفق") &&
    (dealResultValue.includes("موفق") || dealResultValue.includes("معامله شد"));

  return (
    <DashboardConversionFunnelCard
      stages={resolvedStages}
      isLoading={isLoading || (isQueryLoading && !serverFunnel)}
      showPeriodSelector={false}
      summaryLabel="نتیجه معامله"
      summaryValue={dealResultValue}
      summaryValueClassName={isDealSuccess ? "text-tertiary" : "text-on-surface-variant"}
    />
  );
}

export default ViewAdPerformanceFunnelCard;
