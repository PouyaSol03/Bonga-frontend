import { BottomSheet } from "../../../shared/components/BottomSheet";
import { SelectionCheckIndicator } from "../../../shared/components/SelectionCheckIndicator";
import { Button } from "../../../shared/ui/Button";
import { ChoiceIndicator } from "../../../shared/ui/Choice";
import { Typography } from "../../../shared/ui/Typography";
import LinearMoney from "../../../shared/icons/LinearMoney";
import { ageOptions, floorOptions, roomOptions } from "../../advertisements/create/data";
import { toPersianNumber as toPersianDigits } from "../../../shared/lib/numberUtils";
import { CategoryFilterSection } from "./quick-filter/CategoryFilterSection";
import { NeighborhoodFilterSection } from "./quick-filter/NeighborhoodFilterSection";
import { AreaFilterSection } from "./quick-filter/AreaFilterSection";
import { PriceFilterSection } from "./quick-filter/PriceFilterSection";
import { ChoiceFilterSection } from "./quick-filter/ChoiceFilterSection";
import { getSheetTitle } from "./quick-filter/quickFilterHelpers";
import { useSearchMapQuickFilterDraft } from "./quick-filter/useSearchMapQuickFilterDraft";
import type { SearchMapQuickFilterBottomSheetProps, SearchMapQuickFilterId } from "./quick-filter/types";

export type { SearchMapQuickFilterId, SearchMapQuickFilterBottomSheetProps };

export function SearchMapQuickFilterBottomSheet(props: SearchMapQuickFilterBottomSheetProps) {
  const { filterId, isOpen, onClose } = props;
  const draft = useSearchMapQuickFilterDraft(props);

  const choiceOptions =
    filterId === "rooms"
      ? roomOptions
      : filterId === "floor"
        ? floorOptions.filter((option) => !option.includes("بیشتر"))
        : filterId === "building_age"
          ? ageOptions
          : [];

  const isAreaSheet = filterId === "area";
  const isAreaValueListOpen = isAreaSheet && draft.activeAreaBound !== null;

  return (
    <BottomSheet
      ariaLabel={getSheetTitle(filterId)}
      className={`flex flex-col ${
        isAreaSheet
          ? "rounded-t-[24px] transition-[height] duration-300 ease-out motion-reduce:transition-none"
          : ""
      }`}
      contentClassName="flex min-h-0 flex-1 flex-col"
      handleClassName={isAreaSheet ? "h-1 w-[56px] rounded-full bg-outline" : undefined}
      heightClassName={
        isAreaSheet
          ? isAreaValueListOpen
            ? "h-[min(85svh,681px)]"
            : "h-[220px]"
          : filterId === "category"
            ? "h-[min(82svh,680px)]"
            : filterId === "neighborhood"
              ? "h-[min(76svh,640px)]"
              : undefined
      }
      isOpen={isOpen}
      onClose={onClose}
      panelPaddingClassName="pt-3"
      showBackButton={false}
      showHeader={!isAreaSheet}
      showHeaderDivider={!isAreaSheet}
      title={getSheetTitle(filterId)}
      titleIcon={
        filterId === "price" ? <LinearMoney aria-hidden="true" className="h-6 w-6" /> : undefined
      }
      variant="form"
    >
      <div
        className={
          isAreaSheet
            ? "min-h-0 flex-1 overflow-hidden px-4 pt-[14px]"
            : "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
        }
      >
        {filterId === "category" ? (
          <CategoryFilterSection
            category={draft.category}
            onCategoryChange={draft.setCategory}
            onTransactionChange={(t) => {
              draft.setTransaction(t);
              draft.setCategory(undefined);
            }}
            transaction={draft.transaction}
          />
        ) : null}

        {filterId === "neighborhood" ? (
          <NeighborhoodFilterSection
            cityId={draft.cityId}
            isError={draft.neighborhoodsQuery.isError}
            isLoading={draft.neighborhoodsQuery.isLoading}
            neighborhoodQuery={draft.neighborhoodQuery}
            neighborhoods={draft.neighborhoods}
            onNeighborhoodQueryChange={draft.setNeighborhoodQuery}
            onRefetch={() => void draft.neighborhoodsQuery.refetch()}
            onRemoveNeighborhood={(id) =>
              draft.setSelectedNeighborhoodIds((curr) => curr.filter((item) => item !== id))
            }
            onToggleNeighborhood={(id) =>
              draft.setSelectedNeighborhoodIds((curr) =>
                curr.includes(id) ? curr.filter((item) => item !== id) : [...curr, id],
              )
            }
            selectedNeighborhoodIds={draft.selectedNeighborhoodIds}
          />
        ) : null}

        {filterId === "area" ? (
          <AreaFilterSection
            activeAreaBound={draft.activeAreaBound}
            areaMaximum={draft.areaMaximum}
            areaMinimum={draft.areaMinimum}
            customAreaBound={draft.customAreaBound}
            maximumAreaInputRef={draft.maximumAreaInputRef}
            minimumAreaInputRef={draft.minimumAreaInputRef}
            onActiveAreaBoundChange={draft.setActiveAreaBound}
            onAreaMaximumChange={draft.setAreaMaximum}
            onAreaMinimumChange={draft.setAreaMinimum}
            onCustomAreaBoundChange={draft.setCustomAreaBound}
          />
        ) : null}

        {filterId === "price" ? (
          <PriceFilterSection
            onPriceMaximumChange={draft.setPriceMaximum}
            onPriceMinimumChange={draft.setPriceMinimum}
            priceMaximum={draft.priceMaximum}
            priceMinimum={draft.priceMinimum}
          />
        ) : null}

        {filterId === "rooms" || filterId === "floor" || filterId === "building_age" ? (
          <ChoiceFilterSection
            choiceOptions={choiceOptions}
            filterId={filterId}
            onSelectChoices={draft.setSelectedChoices}
            selectedChoices={draft.selectedChoices}
          />
        ) : null}

        {filterId === "owner_type" ? (
          <div className="divide-outline divide-y" dir="rtl">
            {[
              { label: "آژانس املاک", value: "agency" },
              { label: "مشاور", value: "consultant" },
              { label: "شخصی", value: "personal" },
            ].map((option) => {
              const selected = draft.selectedChoices.includes(option.value);
              return (
                <Button
                  unstyled
                  aria-pressed={selected}
                  className="bg-surface text-on-surface flex w-full items-center justify-between px-2 py-6 text-right text-sm leading-5 font-medium"
                  key={option.value}
                  onClick={() =>
                    draft.setSelectedChoices((current) =>
                      selected
                        ? current.filter((v) => v !== option.value)
                        : [...current, option.value],
                    )
                  }
                  type="button"
                >
                  <Typography as="span" variant="body" size="large" weight="regular">
                    {option.label}
                  </Typography>
                  <SelectionCheckIndicator checked={selected} />
                </Button>
              );
            })}
          </div>
        ) : null}

        {filterId === "published_at" ? (
          <div className="flex flex-col" dir="rtl">
            {[
              { label: "یک ساعت پیش", value: "1_hour" },
              { label: "سه ساعت پیش", value: "3_hours" },
              { label: "یک روز پیش", value: "1_day" },
              { label: "۳ روز پیش", value: "3_days" },
              { label: "یک هفته پیش", value: "7_days" },
              { label: "دو هفته پیش", value: "14_days" },
            ].map((option) => {
              const selected = draft.selectedChoices[0] === option.value;
              return (
                <Button
                  unstyled
                  aria-pressed={selected}
                  className={`flex w-full items-center justify-center py-4 text-center text-sm leading-6 ${
                    selected ? "text-primary font-semibold" : "text-on-surface font-normal"
                  }`}
                  key={option.value}
                  onClick={() =>
                    draft.setSelectedChoices(() => (selected ? [] : [option.value]))
                  }
                  type="button"
                >
                  <Typography
                    as="span"
                    variant="body"
                    size="large"
                    weight="regular"
                  >
                    {option.label}
                  </Typography>
                </Button>
              );
            })}
          </div>
        ) : null}

        {filterId === "is_special" || filterId === "has_image" || filterId === "has_video" ? (
          <div className="divide-outline divide-y" dir="rtl">
            {[
              {
                label:
                  filterId === "is_special"
                    ? "فقط آگهی‌های ویژه"
                    : filterId === "has_image"
                      ? "فقط عکس‌دار"
                      : "فقط ویدیودار",
                value: "1",
              },
            ].map((option) => {
              const selected = draft.selectedChoices[0] === option.value;
              return (
                <Button
                  unstyled
                  aria-pressed={selected}
                  className="bg-surface text-on-surface flex h-14 w-full items-center justify-between px-2 py-0 text-right text-sm leading-none font-medium"
                  key={option.value}
                  onClick={() =>
                    draft.setSelectedChoices(() => (selected ? [] : [option.value]))
                  }
                  type="button"
                >
                  <Typography as="span" variant="body" size="medium" weight="regular">
                    {option.label}
                  </Typography>
                  <ChoiceIndicator checked={selected} />
                </Button>
              );
            })}
          </div>
        ) : null}
      </div>

      <footer
        className={`bg-surface shrink-0 px-4 ${
          isAreaSheet ? "pt-0 pb-3" : "border-outline border-t py-3"
        }`}
      >
        <Button
          unstyled
          className={`flex h-10 w-full items-center justify-center rounded-[10px] text-sm font-medium transition-colors ${
            draft.hasRangeError
              ? "bg-outline/40 text-on-surface-variant cursor-not-allowed"
              : "bg-primary text-on-primary active:opacity-90"
          }`}
          disabled={draft.hasRangeError}
          onClick={draft.applyCurrentFilter}
          type="button"
        >
          {draft.isCalculating ? (
            <span className="inline-flex items-center justify-center gap-1.5">
              <span>نمایش</span>
              <span className="inline-flex animate-pulse items-center font-bold tracking-widest">
                ...
              </span>
              <span>آگهی</span>
            </span>
          ) : (
            <span>
              نمایش {toPersianDigits(new Intl.NumberFormat("en-US").format(draft.dynamicCount))} آگهی
            </span>
          )}
        </Button>
      </footer>
    </BottomSheet>
  );
}
