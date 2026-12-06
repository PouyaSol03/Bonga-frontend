import { type ReactNode, useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { type FilterState } from "./filters/filterTypes";
import { readInitialFiltersFromUrl } from "./filters/readInitialFilters";
import { type CategoryKey, type TransactionType } from "./filters/categories";
import { getFilterBlocks } from "./filters/filterBlocks";
import { groupFilterBlocks } from "./filters/blockGrouping";
import { useFilterCountLabel } from "./filters/useFilterCountLabel";
import { initialFilters } from "./filters/filterState";
import { useFilterValues } from "./filters/useFilterValues";
import { buildSearchUrl } from "./filters/buildSearchUrl";
import { getRangeValidationError } from "./filters/numberValues";
import { clearLastMapViewport } from "./map/coordinateHelpers";
import { CategorySelectionScreen } from "./filters/CategorySelectionScreen";
import { PageFrame } from "../../shared/layout/PageFrame";
import { FilterPageHeader } from "./filters/FilterPageHeader";
import { FilterBlockRenderer } from "./filters/FilterBlockRenderer";
import { Button } from "../../shared/ui/Button";
import { Typography } from "../../shared/ui/Typography";
import LinearArrowLeft1 from "../../shared/icons/LinearArrowLeft1";
import LinearCategory from "../../shared/icons/LinearCategory";
import { type FilterBlock } from "./filters/filterTypes";

export {
  categoryGroupsByTransaction,
  categoryLabels,
  getAdvertiseFormCode,
  getListingFromFormCode,
  transactionTabs,
  type CategoryKey,
  type TransactionType,
} from "./filters/categories";

type AdvertisementFilterPageProps = {
  applyBasePath?: string;
  applyButtonLabel?: ReactNode;
  backBasePath?: string;
  title?: string;
};

export function SearchMapFilterPage() {
  return <AdvertisementFilterPage />;
}

function AdvertisementFilterPage({
  applyBasePath = "/search",
  applyButtonLabel: customApplyButtonLabel,
  backBasePath = "/search",
  title = "فیلترها",
}: AdvertisementFilterPageProps) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<FilterState>(readInitialFiltersFromUrl);
  const [categoryPickerInitial, setCategoryPickerInitial] = useState<CategoryKey | undefined>(
    filters.category,
  );
  const focusTarget = useMemo(() => new URLSearchParams(window.location.search).get("focus"), []);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(
    () => focusTarget === "category",
  );
  const contentRef = useRef<HTMLElement | null>(null);

  const filterBlocks = useMemo(() => {
    if (!filters.category) {
      const baseBlocks: FilterBlock[] = [
        { kind: "neighborhood" },
        { kind: "advertiser" },
        { kind: "publicationTime" },
        { kind: "adFlags" },
      ];
      return groupFilterBlocks(baseBlocks);
    }
    const rawBlocks = getFilterBlocks(filters.transaction, filters.category);
    return groupFilterBlocks(rawBlocks);
  }, [filters.transaction, filters.category]);

  const resolvedApplyButtonLabel = useFilterCountLabel(
    filters,
    applyBasePath,
    customApplyButtonLabel,
  );

  useEffect(() => {
    if (!filters.category || !contentRef.current) return;

    const target = new URLSearchParams(window.location.search).get("focus");
    if (!target) return;

    const timer = window.setTimeout(() => {
      const container = contentRef.current;
      const targetSection = container?.querySelector<HTMLElement>(
        `[data-filter-section="${target}"]`,
      );

      if (!container || !targetSection) return;

      container.scrollTo({
        behavior: "smooth",
        top: Math.max(targetSection.offsetTop - 8, 0),
      });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [filterBlocks, filters.category]);

  const changeCategory = (transaction: TransactionType, category: CategoryKey) => {
    setCategoryPickerInitial(category);
    setIsCategoryPickerOpen(false);
    setFilters({
      ...initialFilters,
      transaction,
      category,
    });
  };

  const openCategoryPicker = () => {
    setCategoryPickerInitial(filters.category);
    setIsCategoryPickerOpen(true);
  };

  const { setRangeValue, setSingleValue, toggleMultiValue, setToggleValue } =
    useFilterValues(setFilters);

  const percentRangeIds = new Set<string>();
  for (const block of filterBlocks) {
    if (block.kind === "range" && block.variant === "percent") {
      percentRangeIds.add(block.id);
    } else if (block.kind === "range-group") {
      for (const item of block.blocks) {
        if (item.variant === "percent") percentRangeIds.add(item.id);
      }
    }
  }

  const hasRangeError = Object.entries(filters.ranges).some(([id, range]) =>
    Boolean(
      getRangeValidationError(range?.minimum ?? "", range?.maximum ?? "", {
        maxLimit: percentRangeIds.has(id) ? 100 : undefined,
      }),
    ),
  );

  const applyFilters = () => {
    if (hasRangeError) return;
    clearLastMapViewport();
    navigate(buildSearchUrl(filters, applyBasePath), {
      replace: true,
      state: window.history.state ?? {},
    });
  };

  if (isCategoryPickerOpen) {
    return (
      <CategorySelectionScreen
        backBasePath={backBasePath}
        initialCategory={categoryPickerInitial}
        initialTransaction={filters.transaction}
        onConfirm={changeCategory}
      />
    );
  }

  return (
    <PageFrame
      className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <FilterPageHeader
        backBasePath={backBasePath}
        title={title}
        transaction={filters.transaction}
        category={filters.category}
        openCategoryPicker={openCategoryPicker}
      />

      <main
        ref={contentRef}
        className="bg-surface-container min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-0"
      >
        {!filters.category ? (
          <section
            className="border-surface-container bg-surface border-b-8 px-4 py-2"
            data-filter-section="category"
            dir="rtl"
          >
            <Button
              unstyled
              className="flex min-h-10 w-full items-center justify-between gap-3 text-right"
              onClick={openCategoryPicker}
              type="button"
            >
              <div className="text-on-surface flex min-w-0 items-center gap-2 text-base leading-6 font-medium">
                <LinearCategory className="h-6 w-6" />
                <Typography as="span" variant="label" size="large" weight="medium">
                  دسته‌بندی
                </Typography>
              </div>
              <div className="text-primary flex shrink-0 items-center gap-1 text-sm leading-5 font-medium">
                <Typography
                  as="span"
                  variant="label"
                  size="medium"
                  weight="medium"
                  className="text-primary"
                >
                  انتخاب
                </Typography>
                <LinearArrowLeft1 className="text-primary h-5 w-5" />
              </div>
            </Button>
          </section>
        ) : null}

        {filterBlocks.map((block, index) => (
          <FilterBlockRenderer
            key={"id" in block ? `${block.kind}-${block.id}` : block.kind}
            applyButtonLabel={resolvedApplyButtonLabel}
            block={block}
            filters={filters}
            nextBlock={filterBlocks[index + 1]}
            onApply={applyFilters}
            previousBlock={filterBlocks[index - 1]}
            setFilters={setFilters}
            setRangeValue={setRangeValue}
            setSingleValue={setSingleValue}
            setToggleValue={setToggleValue}
            toggleMultiValue={toggleMultiValue}
            focusTarget={focusTarget}
          />
        ))}
      </main>

      <footer className="bg-surface shrink-0 px-4 py-3 shadow-[0_-4px_10px_rgba(26,26,26,0.04)]">
        <div dir="rtl">
          <Button
            unstyled
            className={`flex h-10 w-full items-center justify-center rounded-lg text-sm leading-5 font-medium no-underline transition-colors ${
              hasRangeError
                ? "bg-outline/40 text-on-surface-variant cursor-not-allowed"
                : "bg-primary text-on-primary active:opacity-90"
            }`}
            disabled={hasRangeError}
            onClick={applyFilters}
            type="button"
          >
            {resolvedApplyButtonLabel}
          </Button>
        </div>
      </footer>
    </PageFrame>
  );
}
