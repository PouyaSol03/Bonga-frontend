import { Typography } from "../../../../shared/ui/Typography";
import LinearAnalytics from "../../../../shared/icons/LinearAnalytics";

interface DashboardChartEmptyStateProps {
  title?: string;
  description?: string;
  className?: string;
}

export function DashboardChartEmptyState({
  title = "داده‌ای برای نمایش وجود ندارد",
  description,
  className = "",
}: DashboardChartEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-4 py-10 text-center ${className}`}
    >
      <div className="bg-surface-container text-on-surface-variant mb-3 flex h-12 w-12 items-center justify-center rounded-full">
        <LinearAnalytics className="h-6 w-6" />
      </div>
      <Typography
        as="p"
        variant="body"
        size="medium"
        weight="medium"
        className="text-on-surface text-sm"
      >
        {title}
      </Typography>
      {description && (
        <Typography
          as="p"
          variant="body"
          size="small"
          weight="regular"
          className="text-on-surface-variant mt-1 max-w-[260px] text-xs"
        >
          {description}
        </Typography>
      )}
    </div>
  );
}
