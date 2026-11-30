import NoSearchIcon from "../assets/icons/NoSearch.svg";
import { Typography } from "../ui/Typography";

type SearchEmptyStateProps = {
  className?: string;
  compact?: boolean;
  description?: string;
  title?: string;
};

export function SearchEmptyState({
  className = "",
  compact = false,
  description = "فیلترها یا عبارت جستجو را تغییر دهید و دوباره تلاش کنید.",
  title = "هیچ نتیجه‌ای یافت نشد!",
}: SearchEmptyStateProps) {
  return (
    <div
      className={`mx-auto flex ${compact ? "min-h-[240px]" : "h-full min-h-0 flex-1"} w-full flex-col items-center justify-center px-6 text-center ${className}`}
    >
      <img
        alt=""
        aria-hidden="true"
        className="h-[66px] w-[66px] shrink-0 object-contain"
        draggable={false}
        src={NoSearchIcon}
      />
      <Typography
        as="h2"
        variant="title"
        size="medium"
        weight="semibold"
        className="text-on-surface m-0 mt-4 text-base leading-6 font-semibold"
      >
        {title}
      </Typography>
      <Typography
        as="p"
        variant="body"
        size="medium"
        weight="regular"
        className="text-on-surface-variant m-0 mt-2 max-w-[320px] text-sm leading-6 font-normal"
      >
        {description}
      </Typography>
    </div>
  );
}
