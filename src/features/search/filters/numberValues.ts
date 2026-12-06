import { toEnglishDigits, toPersianDigits } from "../../../shared/lib/numberUtils";
import { formatPrice, formatBigNumber } from "../../../shared/lib/MoneyHandler";

export function normalizeExactFilterValue(value: string | undefined) {
  if (!value) return "";

  const trimmed = value.trim();
  if (trimmed === "همکف" || trimmed === "بدون") return "0";

  const normalized = toEnglishDigits(trimmed)
    .replace(/‌/g, " ")
    .replace(/سال/g, "")
    .replace(/اتاق/g, "")
    .replace(/طبقه/g, "")
    .replace(/نفر/g, "")
    .replace(/و بیشتر/g, "")
    .replace(/\+/g, "")
    .trim();

  if (/\d/.test(normalized)) {
    const numericValue = normalized.replace(/[^\d.-]/g, "");
    if (numericValue && !isNaN(Number(numericValue))) {
      return numericValue;
    }
  }

  return trimmed;
}

export function normalizeMultiExactFilterValue(values: string[] | undefined) {
  return (values ?? []).map(normalizeExactFilterValue).filter(Boolean).join("_");
}

export function normalizeRangeNumber(value: string | undefined) {
  if (!value) return "";

  return toEnglishDigits(value).replace(/[^\d.]/g, "");
}

export function formatPersianGroupedNumberInput(value: string) {
  const normalized = normalizeRangeNumber(value);

  if (!normalized) return "";

  const [integerPart, decimalPart] = normalized.split(".");
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, "،");

  return toPersianDigits(decimalPart !== undefined ? `${grouped}.${decimalPart}` : grouped);
}

export function formatPersianPlainNumber(value: string | number) {
  const normalized = normalizeRangeNumber(String(value));

  return normalized ? toPersianDigits(normalized) : "";
}

export function formatMoneyInputValue(value: string | number | undefined) {
  const normalized = normalizeRangeNumber(String(value ?? ""));
  const numericValue = Number(normalized);

  return normalized && numericValue > 0 ? formatPrice(numericValue) : "";
}

export function getMoneySupportingText(value: string | number | undefined) {
  const normalized = normalizeRangeNumber(String(value ?? ""));
  const numericValue = Number(normalized);

  return normalized && numericValue > 0 ? `${formatBigNumber(numericValue)} تومان` : "";
}

export function parseRangeNumber(value: string | undefined): number | null {
  const normalized = normalizeRangeNumber(value);
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getRangeValidationError(
  minimum: string,
  maximum: string,
  options?: { maxLimit?: number },
): string | null {
  const minVal = parseRangeNumber(minimum);
  const maxVal = parseRangeNumber(maximum);

  if (options?.maxLimit !== undefined) {
    if (
      (minVal !== null && minVal > options.maxLimit) ||
      (maxVal !== null && maxVal > options.maxLimit)
    ) {
      return `مقدار نمی‌تواند بیشتر از ${toPersianDigits(options.maxLimit)} باشد.`;
    }
  }

  if (minVal !== null && maxVal !== null && minVal > maxVal) {
    return "حداقل نمی‌تواند از حداکثر بیشتر باشد.";
  }

  return null;
}

export function filterRangeOptionsByBound(
  options: readonly string[],
  bound: "minimum" | "maximum" | undefined,
  otherValue: string | undefined,
  customOptionLabel = "مقدار دلخواه",
): string[] {
  if (!bound) return [...options];
  const otherVal = parseRangeNumber(otherValue);
  if (otherVal === null) return [...options];

  return options.filter((option) => {
    if (option === customOptionLabel) return true;
    const optionVal = parseRangeNumber(option);
    if (optionVal === null) return true;
    return bound === "minimum" ? optionVal <= otherVal : optionVal >= otherVal;
  });
}
