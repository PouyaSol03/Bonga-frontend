import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persianFa from "react-date-object/locales/persian_fa";

/** Formats an ISO timestamp as a Jalali weekday + day + month (e.g. `پنجشنبه ۱۸ تیر`). */
export function formatJalaliDateLabel(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

/** Formats an ISO timestamp as 24-hour Persian time (e.g. `۱۸:۰۰`). */
export function formatFaTimeLabel(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

/** Formats a `YYYY/MM/DD` Jalali date string as `dddd D MMMM`. */
export function formatJalaliYmdDisplay(ymd: string): string {
  if (!ymd) return "";
  try {
    return new DateObject({
      date: ymd,
      format: "YYYY/MM/DD",
      calendar: persian,
      locale: persianFa,
    }).format("dddd D MMMM");
  } catch {
    return ymd;
  }
}

/** Returns today's Jalali date formatted as `YYYY/MM/DD`. */
export function getTodayJalaliYmd(): string {
  return new DateObject({ calendar: persian, locale: persianFa }).format("YYYY/MM/DD");
}
