import { ColorableSvgIcon } from "../../../../shared/components/ColorableSvgIcon";
import { FeaturesIcons } from "../../components/FeaturesIcons";
import { ViewAdIcon } from "../ViewAdIcon";
import type { DetailItem } from "../viewAdTypes";
import LinearStar from "../../../../shared/icons/LinearStar";
import { Typography } from "../../../../shared/ui/Typography";
import { toPersianDigits } from "../../../../shared/lib/numberUtils";

function DetailItemIcon({
  className = "h-6 w-6 shrink-0",
  item,
}: {
  className?: string;
  item: Pick<
    DetailItem,
    "icon" | "iconSrc" | "featureIconLabel" | "hideFallbackIcon" | "label" | "value"
  >;
}) {
  if (item.featureIconLabel) {
    return <FeaturesIcons className={className} feature={item.featureIconLabel} />;
  }

  if (item.iconSrc) {
    return <ColorableSvgIcon className={className} src={item.iconSrc} />;
  }

  if (item.hideFallbackIcon) {
    return (
      <Typography
        as="span"
        variant="body"
        size="medium"
        weight="regular"
        aria-hidden="true"
        className={`block ${className}`}
      />
    );
  }

  return <ViewAdIcon className={className} name={item.icon} />;
}

export function FormattedDetailValueView({
  value,
  tone,
  className = "",
}: {
  value: string;
  tone?: "neutral" | "danger" | "success" | "warning";
  className?: string;
}) {
  const text = toPersianDigits(value.trim());

  const match = text.match(/^([\d\u06F0-\u06F9,.\s]+)\s*(مترمربع|متر مربع)$/);
  if (match) {
    const numPart = match[1].trim();
    const unitPart = match[2].trim();
    return (
      <div className={`inline-flex items-baseline gap-1 [direction:rtl] ${className}`}>
        <Typography
          as="span"
          variant="label"
          size="large"
          weight="semibold"
          className={tone === "danger" ? "text-error" : "text-on-surface"}
        >
          {numPart}
        </Typography>
        <Typography
          as="span"
          variant="label"
          size="small"
          weight="medium"
          className={tone === "danger" ? "text-error" : "text-on-surface"}
        >
          {unitPart}
        </Typography>
      </div>
    );
  }

  return (
    <Typography
      as="span"
      variant="label"
      size="large"
      weight="semibold"
      className={`${tone === "danger" ? "text-error" : "text-on-surface"} ${className}`}
    >
      {text}
    </Typography>
  );
}

function parseStarRatingCount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.min(5, Math.max(1, Math.round(value)));
  }
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (text.includes("★")) {
    const count = (text.match(/★/g) || []).length;
    if (count > 0) return count;
  }
  const english = text
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  const match = english.match(/\d+/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isFinite(num) && num > 0 ? Math.min(5, Math.max(1, Math.round(num))) : null;
}

export function PropertyGrid({
  items,
  withLabels = true,
  className = "mt-6",
}: {
  items: DetailItem[];
  withLabels?: boolean;
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-2 gap-x-6 gap-y-6 [direction:rtl] ${className}`}>
      {items.map((item) => {
        const isStarRating =
          item.icon === "star" || item.label.includes("رتبه") || item.label.includes("ستاره");
        const starCount = isStarRating ? parseStarRatingCount(item.value) : null;

        return (
          <div
            className={`flex min-w-0 items-start gap-2 ${item.fullWidth ? "col-span-2" : ""}`}
            key={`${item.icon}-${item.label}-${item.value}`}
          >
            <DetailItemIcon className="text-on-surface-variant h-6 w-6 shrink-0" item={item} />
            <div className="min-w-0 text-right">
              <div className="flex flex-wrap items-center justify-start gap-1 [direction:rtl]">
                {starCount !== null ? (
                  <div
                    className="flex items-center gap-0.5 [direction:ltr]"
                    aria-label={`${starCount} ستاره از ۵`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <LinearStar
                        aria-hidden="true"
                        className={`h-4 w-4 ${star <= starCount ? "text-warning" : "text-outline"}`}
                        innerColor={star <= starCount ? "currentColor" : "transparent"}
                        key={star}
                      />
                    ))}
                  </div>
                ) : (
                  <FormattedDetailValueView tone={item.tone} value={item.value} />
                )}
                {item.inlineNote ? (
                  <Typography
                    as="span"
                    variant="label"
                    size="small"
                    weight="medium"
                    className="text-on-surface-variant-low"
                  >
                    {item.inlineNote}
                  </Typography>
                ) : null}
                {item.statusBadge ? (
                  <Typography
                    as="span"
                    variant="label"
                    size="small"
                    weight="medium"
                    className="bg-error-container text-error rounded-md px-2 py-1"
                  >
                    {item.statusBadge}
                  </Typography>
                ) : null}
              </div>
              {withLabels ? (
                <Typography variant="label" size="small" weight="medium" className="text-on-surface-variant-low">
                  {item.label}
                </Typography>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
