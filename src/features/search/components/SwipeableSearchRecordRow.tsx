import LinearDelete from "../../../shared/icons/LinearDelete";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import type { SavedSearchItem } from "../api/saved-search.service";
import type { SearchHistoryItem } from "../api/search-history.service";
import { useSwipeToDelete } from "../hooks/useSwipeToDelete";

function ApartmentIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M17.9492 21V5C17.9492 4.00589 16.9492 3 15.9492 3H7.94922C6.94922 3 5.94922 4.00589 5.94922 5V21M4 21H20M14 21V17C14 16.5 13.5 16 13 16H11C10.5 16 10 16.5 10 17V21M14 7H10M14 10H10M14 13H10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SwipeableSearchRecordRow({
  item,
  isDeleting,
  onDelete,
  onSelect,
  variant = "home",
}: {
  item: SearchHistoryItem | SavedSearchItem;
  isDeleting: boolean;
  onDelete: () => void;
  onSelect: () => void;
  variant?: "home" | "map";
}) {
  const isHome = variant === "home";
  const { didSwipeRef, dragOffset, pointerProps } = useSwipeToDelete({
    isDeleting,
    onDelete,
    threshold: isHome ? 52 : 64,
  });

  const tags =
    item.content.length > 0
      ? item.content
      : "subtitle" in item && item.subtitle
        ? [item.subtitle]
        : [];

  return (
    <article
      className={
        isHome
          ? `bg-surface relative h-[119px] overflow-hidden select-none ${isDeleting ? "opacity-60" : ""}`
          : `border-outline bg-error-container relative min-h-[92px] overflow-hidden border-b select-none last:border-b-0 ${isDeleting ? "opacity-60" : ""}`
      }
      {...pointerProps}
    >
      <div className={isHome ? "bg-error-container/30 relative h-[118px] overflow-hidden" : ""}>
        <Button
          unstyled
          aria-label={`حذف ${item.title}`}
          className={
            isHome
              ? "bg-error-container/30 text-error absolute inset-y-0 left-0 flex w-20 flex-col items-center justify-center gap-1"
              : "bg-error-container text-error absolute inset-y-0 left-0 flex w-20 items-center justify-center text-sm font-medium"
          }
          data-delete-action="true"
          disabled={isDeleting}
          onClick={onDelete}
          type="button"
        >
          {isHome ? <LinearDelete className="h-6 w-6" /> : null}
          <Typography as="span" variant="label" size="small" weight="medium" className="text-error">
            حذف
          </Typography>
        </Button>

        <Button
          unstyled
          className={
            isHome
              ? "bg-surface relative flex h-[118px] w-full flex-col px-4 py-4 text-right transition-transform duration-150 ease-out"
              : "bg-surface relative flex min-h-[92px] w-full flex-col justify-center px-4 py-4 text-right transition-transform duration-150 ease-out"
          }
          disabled={isDeleting}
          onClick={() => {
            if (!didSwipeRef.current) onSelect();
          }}
          style={{ transform: `translateX(${dragOffset}px)` }}
          type="button"
        >
          {isHome ? (
            <span className="flex w-full items-center gap-2 [direction:rtl]">
              <span className="text-on-surface-variant grid h-6 w-6 shrink-0 place-items-center">
                <ApartmentIcon />
              </span>
              <Typography
                as="span"
                variant="body"
                size="large"
                weight="medium"
                className="text-on-surface min-w-0 flex-1 text-right leading-6 break-words whitespace-normal"
              >
                {item.title}
              </Typography>
            </span>
          ) : (
            <strong className="text-on-surface block text-base leading-6 font-medium">
              {item.title}
            </strong>
          )}

          {tags.length > 0 ? (
            <span
              className={
                isHome
                  ? "mt-2 flex w-full flex-wrap justify-start gap-2 pr-8 [direction:rtl]"
                  : "mt-2 flex flex-wrap gap-2"
              }
            >
              {tags.map((tag) =>
                isHome ? (
                  <Typography
                    as="span"
                    variant="body"
                    size="small"
                    weight="regular"
                    className="bg-surface-container text-on-surface-variant inline-flex h-6 max-w-full items-center rounded-[6px] px-2 text-right"
                    key={tag}
                  >
                    {tag}
                  </Typography>
                ) : (
                  <Typography
                    as="span"
                    variant="label"
                    size="small"
                    weight="medium"
                    className="bg-surface-container-high text-on-surface-variant rounded-md px-2 py-1 text-xs leading-4 font-medium"
                    key={tag}
                  >
                    {tag}
                  </Typography>
                ),
              )}
            </span>
          ) : null}
        </Button>
      </div>

      {isHome ? <div aria-hidden="true" className="bg-outline h-px" /> : null}
    </article>
  );
}
