import { toPersianDigits } from "../../../shared/lib/numberUtils";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import type { QuickAdvertisementSearchItem } from "../api/quick-advertisement-search.service";

export function QuickSearchResultRow({
  item,
  onSelect,
}: {
  item: QuickAdvertisementSearchItem;
  onSelect: () => void;
}) {
  const formattedCount =
    item.count >= 1000 ? `${toPersianDigits(1000)}+ آگهی` : `${toPersianDigits(item.count)} آگهی`;

  return (
    <div className="bg-surface">
      <Button
        unstyled
        className="bg-surface flex h-[72px] w-full cursor-pointer items-center justify-between gap-4 px-4 text-right [direction:ltr]"
        onClick={onSelect}
        type="button"
      >
        <Typography
          as="span"
          variant="body"
          size="small"
          weight="regular"
          className="text-on-surface-variant-low inline-flex shrink-0 [direction:rtl]"
        >
          {formattedCount}
        </Typography>

        <span className="flex min-w-0 flex-1 flex-col items-start [direction:rtl]">
          <Typography
            as="span"
            variant="label"
            size="medium"
            weight="semibold"
            className="text-on-surface max-w-full truncate"
          >
            {item.title}
          </Typography>
          {item.category ? (
            <Typography
              as="span"
              variant="body"
              size="medium"
              weight="regular"
              className="text-on-surface-variant-low max-w-full truncate"
            >
              {item.category}
            </Typography>
          ) : null}
        </span>
      </Button>
      <div aria-hidden="true" className="bg-outline mx-4 h-px" />
    </div>
  );
}
