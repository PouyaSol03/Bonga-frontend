import { useState } from "react";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import { Chip } from "../../../shared/ui/Chip";
import { ChevronLeftIcon } from "./filterIcons";
import { BottomSheet } from "../../../shared/components/BottomSheet";
import { ChoiceIndicator } from "../../../shared/ui/Choice";

export function SelectOnlySection({
  label,
  onChange,
  options,
  sectionId,
  topPadding = false,
  value,
}: {
  label: string;
  onChange: (value: string | undefined) => void;
  options: readonly string[];
  sectionId?: string;
  topPadding?: boolean;
  value?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      className={`bg-surface px-4 ${topPadding ? "pt-2" : ""}`}
      data-filter-section={sectionId}
      dir="rtl"
    >
      <div className="border-outline flex h-[59px] w-full items-center justify-between gap-3 border-b text-right">
        <Button
          unstyled
          className="flex h-full min-w-0 flex-1 items-center text-right"
          onClick={() => setIsOpen(true)}
          type="button"
        >
          <Typography
            as="span"
            variant="label"
            size="large"
            weight="medium"
            className="text-on-surface truncate"
          >
            {label}
          </Typography>
        </Button>

        {value ? (
          <Chip
            aria-label={`ویرایش ${value}`}
            className="bg-primary-container text-on-primary-container h-9 max-w-[55%] px-2 py-2 [&_svg]:h-4 [&_svg]:w-4"
            onClick={() => setIsOpen(true)}
            onRemove={() => onChange(undefined)}
            removable
            selected
          >
            {value}
          </Chip>
        ) : (
          <Button
            unstyled
            className="text-primary flex h-full shrink-0 items-center gap-1 text-sm leading-5 font-medium"
            onClick={() => setIsOpen(true)}
            type="button"
          >
            <Typography as="span" variant="body" size="medium" weight="regular">
              انتخاب
            </Typography>
            <ChevronLeftIcon />
          </Button>
        )}
      </div>

      <BottomSheet
        ariaLabel={label}
        contentClassName="px-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] pt-2"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        showHeaderDivider={sectionId === "published_at" || label.includes("زمان انتشار")}
        title={label}
        variant="actions"
      >
        <div className={sectionId === "published_at" || label.includes("زمان انتشار") ? "flex flex-col" : "divide-outline divide-y"} dir="rtl">
          {options.map((option) => {
            const selected = value === option;
            const isPublishedAt = sectionId === "published_at" || label.includes("زمان انتشار");

            return (
              <Button
                unstyled
                aria-pressed={selected}
                className={
                  isPublishedAt
                    ? `flex w-full items-center justify-center py-4 text-center text-sm leading-6 ${
                        selected ? "text-primary font-medium" : "text-on-surface font-normal"
                      }`
                    : "bg-surface text-on-surface flex w-full items-center justify-between px-2 py-6 text-right text-sm leading-5 font-medium"
                }
                key={option}
                onClick={() => {
                  onChange(selected ? undefined : option);
                  setIsOpen(false);
                }}
                type="button"
              >
                <Typography
                  as="span"
                  variant="body"
                  size="large"
                  weight="regular"
                >
                  {option}
                </Typography>
                {isPublishedAt ? null : <ChoiceIndicator checked={selected} />}
              </Button>
            );
          })}
        </div>
      </BottomSheet>
    </section>
  );
}
