import { useState } from "react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persianFa from "react-date-object/locales/persian_fa";
import { Link } from "react-router";
import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
} from "../../../shared/constants/roles.constants";
import { SwitchButton } from "../../../shared/components/SwitchButton";
import { TopBar } from "../../../shared/components/TopBar";
import LinearCalendar from "../../../shared/icons/LinearCalendar";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { toPersianDigits } from "../../../shared/lib/numberUtils";
import { Button } from "../../../shared/ui/Button";
import { TextField } from "../../../shared/ui/TextField";
import { Typography } from "../../../shared/ui/Typography";
import { JalaliDatePickerSheet } from "../../advertisements/create/steps/project/JalaliDatePickerSheet";
import { adManagementPaths } from "./adManagementData";
import { NeighborhoodPickerRow } from "./filter/components/NeighborhoodPickerRow";
import { PropertyTypeSelectionScreen } from "./filter/components/PropertyTypeSelectionScreen";
import { PublisherSelectField } from "./filter/components/PublisherSelectField";
import { SingleSelectField } from "./filter/components/SingleSelectField";
import { TransactionSection } from "./filter/components/TransactionSection";
import { statusOptions } from "./filter/filterHelpers";
import { useAdFilterState } from "./filter/useAdFilterState";

export function IndependentConsultantAdFilterPage() {
  const f = useAdFilterState();
  const [isLeadVisitDatePickerOpen, setIsLeadVisitDatePickerOpen] = useState(false);
  const activeRole = useActiveAuthRole();
  const isConsultant =
    activeRole === REAL_ESTATE_CONSULTANT || activeRole === INDEPENDENT_CONSULTANT;

  if (f.isPropertyTypePickerOpen && f.transaction) {
    return (
      <PropertyTypeSelectionScreen
        initialPropertyTypes={f.propertyTypes}
        onBack={() => f.setIsPropertyTypePickerOpen(false)}
        onConfirm={f.confirmPropertyType}
        transaction={f.transaction}
      />
    );
  }

  return (
    <PageFrame
      className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar
        backState={{
          filters: f.initialFilters,
          onlyMine: f.isAssignedTab || isConsultant ? false : f.previousOnlyMine,
          tab: f.tab,
        }}
        backTo={adManagementPaths.root}
        className="bg-surface-container"
        title="فیلتر"
      />

      <main className="bg-surface-container min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-6 [-webkit-overflow-scrolling:touch]">
        <NeighborhoodPickerRow
          onChange={f.setSelectedNeighborhoods}
          selectedNeighborhoods={f.selectedNeighborhoods}
        />

        <TransactionSection
          onOpenPropertyTypePicker={f.openPropertyTypePicker}
          onRemovePropertyType={f.removePropertyType}
          onSelectTransaction={f.selectTransaction}
          propertyTypes={f.propertyTypes}
          transaction={f.transaction}
        />

        {!f.isAssignedTab ? (
          <section
            className="bg-surface mt-2 space-y-6 px-4 py-6"
            aria-label="فیلترهای تکمیلی"
          >
            <SingleSelectField
              indicator="radio"
              label="وضعیت آگهی"
              onChange={f.setStatus}
              options={statusOptions}
              value={f.status}
            />
            <PublisherSelectField onChange={f.setPublisher} value={f.publisher} />
          </section>
        ) : null}

        {!f.isAssignedTab ? (
          <section
            className="bg-surface mt-2"
            aria-label="گزینه‌های نمایش آگهی"
          >
            {!isConsultant ? (
              <div className="border-outline/40 flex items-center justify-between border-b p-4">
                <Typography
                  as="h2"
                  variant="label"
                  size="large"
                  weight="medium"
                  className="text-on-surface m-0"
                >
                  آگهی من
                </Typography>
                <SwitchButton
                  ariaLabel="نمایش آگهی من"
                  checked={f.onlyMine}
                  onChange={f.setOnlyMine}
                />
              </div>
            ) : null}

            <div className="flex items-center justify-between p-4">
              <Typography
                as="h2"
                variant="label"
                size="large"
                weight="medium"
                className="text-on-surface m-0"
              >
                بازدید سرنخ
              </Typography>
              <SwitchButton
                ariaLabel="نمایش آگهی‌های بازدید سرنخ"
                checked={f.leadVisit}
                onChange={(checked) => {
                  f.setLeadVisit(checked);
                  if (!checked) {
                    f.setLeadVisitDate("");
                  }
                }}
              />
            </div>

            {f.leadVisit ? (
              <div className="px-4 pb-4">
                <div
                  className="relative cursor-pointer"
                  onClick={() => setIsLeadVisitDatePickerOpen(true)}
                >
                  <TextField
                    className="pointer-events-none"
                    label="تاریخ بازدید"
                    readOnly
                    trailingSlot={
                      <button
                        className="text-on-surface-variant pointer-events-auto cursor-pointer p-1 transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsLeadVisitDatePickerOpen(true);
                        }}
                        title="انتخاب از تقویم"
                        type="button"
                      >
                        <LinearCalendar className="h-5 w-5" />
                      </button>
                    }
                    value={f.leadVisitDate}
                  />
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
      </main>

      <JalaliDatePickerSheet
        isOpen={isLeadVisitDatePickerOpen}
        onClose={() => setIsLeadVisitDatePickerOpen(false)}
        onConfirm={(date) => {
          const formattedDate = new DateObject({
            calendar: persian,
            date,
            format: "YYYY/MM/DD",
            locale: persianFa,
          }).format("dddd D MMMM");
          f.setLeadVisitDate(toPersianDigits(formattedDate));
          setIsLeadVisitDatePickerOpen(false);
        }}
        title="تاریخ بازدید"
        value={f.leadVisitDate}
      />

      <footer className="bg-surface shrink-0 px-4 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgba(26,26,26,0.08)]">
        <div className="grid grid-cols-2 gap-4 [direction:ltr]">
          <Link
            className="bg-primary text-on-primary inline-flex h-10 items-center justify-center rounded-lg text-sm leading-5 font-medium no-underline"
            state={{ filters: f.filters, onlyMine: f.isAssignedTab ? false : f.onlyMine, tab: f.tab }}
            to={adManagementPaths.root}
          >
            اعمال
          </Link>
          <Button
            unstyled
            className="border-primary bg-surface text-primary h-10 rounded-lg border text-sm leading-5 font-medium"
            onClick={f.resetFilters}
            type="button"
          >
            حذف فیلتر
          </Button>
        </div>
      </footer>
    </PageFrame>
  );
}
