import { FormTextField } from "../../../../shared/form/FormControls";
import { Typography } from "../../../../shared/ui/Typography";
import { formatBigNumber } from "../../../../shared/lib/MoneyHandler";
import { getRangeValidationError } from "../../filters/numberValues";
import { formatGroupedNumber, normalizeNumber } from "./quickFilterHelpers";

type PriceFilterSectionProps = {
  onPriceMaximumChange: (val: string) => void;
  onPriceMinimumChange: (val: string) => void;
  priceMaximum: string;
  priceMinimum: string;
};

export function PriceFilterSection({
  onPriceMaximumChange,
  onPriceMinimumChange,
  priceMaximum,
  priceMinimum,
}: PriceFilterSectionProps) {
  const priceError = getRangeValidationError(priceMinimum, priceMaximum);

  return (
    <div className="space-y-4" dir="rtl">
      <FormTextField
        badge="تومان"
        label="حداقل"
        onChange={(event) => onPriceMinimumChange(normalizeNumber(event.target.value))}
        onClear={() => onPriceMinimumChange("")}
        placeholder="حداقل قیمت"
        supportingText={priceMinimum ? `${formatBigNumber(Number(priceMinimum))} تومان` : undefined}
        value={formatGroupedNumber(priceMinimum)}
      />
      <FormTextField
        badge="تومان"
        label="حداکثر"
        onChange={(event) => onPriceMaximumChange(normalizeNumber(event.target.value))}
        onClear={() => onPriceMaximumChange("")}
        placeholder="حداکثر قیمت"
        supportingText={priceMaximum ? `${formatBigNumber(Number(priceMaximum))} تومان` : undefined}
        value={formatGroupedNumber(priceMaximum)}
      />
      {priceError ? (
        <Typography as="p" variant="body" size="small" className="text-error text-right">
          {priceError}
        </Typography>
      ) : null}
    </div>
  );
}
