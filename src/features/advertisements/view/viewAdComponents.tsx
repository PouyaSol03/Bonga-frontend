import type { ReactNode } from "react";
import { Link } from "react-router";

import { TopBar } from "../../../shared/components/TopBar";
import { ViewAdIcon } from "./ViewAdIcon";
import type { IconName } from "./viewAdTypes";
import LinearArrowLeft1 from "../../../shared/icons/LinearArrowLeft1";
import LinearStar from "../../../shared/icons/LinearStar";
import { Typography } from "../../../shared/ui/Typography";

export function ViewAdTopBar({
  actionIcons = ["share", "note", "bookmark"],
  backTo,
  bookmarked = false,
  onBack,
  onAction,
  title,
}: {
  actionIcons?: IconName[];
  backTo?: string;
  bookmarked?: boolean;
  onBack?: () => void;
  onAction?: (icon: IconName) => void;
  title?: string;
}) {
  return (
    <TopBar
      actions={actionIcons.map((icon) => ({
        icon: (
          <ViewAdIcon
            className={icon === "bookmark" && bookmarked ? "text-on-surface" : ""}
            filled={icon === "bookmark" && bookmarked}
            name={icon}
          />
        ),
        id: icon,
        label: getActionLabel(icon),
        onClick: onAction ? () => onAction(icon) : undefined,
      }))}
      backTo={backTo}
      onBack={onBack}
      title={title}
    />
  );
}

function getActionLabel(icon: IconName) {
  switch (icon) {
    case "attachment":
      return "پیوست";
    case "bookmark":
      return "نشان کردن";
    case "note":
      return "افزودن یادداشت";
    case "share":
      return "اشتراک‌گذاری";
    default:
      return "اقدام";
  }
}

export function DetailSection({
  children,
  mutedTitle = false,
  title,
}: {
  children: ReactNode;
  icon: IconName;
  mutedTitle?: boolean;
  title: string;
}) {
  return (
    <section className="border-surface-container bg-surface border-t-8 px-4 py-4">
      <div className="flex h-6 items-center justify-end [direction:ltr]">
        <Typography
          as="h2"
          variant="title"
          size="medium"
          weight="semibold"
          className={`m-0 text-right text-lg leading-6 font-semibold ${
            mutedTitle ? "text-on-surface-variant-low" : "text-on-surface"
          }`}
        >
          {title}
        </Typography>
      </div>
      {children}
    </section>
  );
}

import { DetailInfoCheckBadges } from "./components/DetailInfoCards";
import type { DetailInfoItem } from "./details/detailCore";

export function PropertyOverviewBadges({ badges }: { badges?: DetailInfoItem[] }) {
  if (!badges || badges.length === 0) return null;
  return (
    <div className="mt-6">
      <DetailInfoCheckBadges badges={badges} />
    </div>
  );
}

export function MoreLink({ children, to }: { children: ReactNode; to: string }) {
  return (
    <Link
      className="text-primary focus-visible:outline-primary/25 mx-auto mt-4 flex h-7 w-fit items-center justify-center gap-1 px-4 text-sm font-medium no-underline focus-visible:outline-3 focus-visible:outline-offset-2"
      to={to}
    >
      <Typography as="span" variant="label" size="medium" weight="medium" className="text-primary">
        {children}
      </Typography>
      <LinearArrowLeft1 className="text-primary h-4 w-4 shrink-0" />
    </Link>
  );
}

export function AccommodationRatingBanner({
  count,
  label = "رتبه اقامتگاه",
  className = "",
}: {
  count: number;
  label?: string;
  className?: string;
}) {
  const normalizedCount = Math.min(5, Math.max(1, count));

  return (
    <div
      className={`border-on-warning-container/16 bg-on-warning-container/8 flex w-full items-center justify-start gap-3 rounded-lg border p-2 [direction:rtl] ${className}`}
    >
      <Typography
        as="span"
        variant="label"
        size="medium"
        weight="medium"
        className="text-on-surface"
      >
        {label}
      </Typography>
      <div
        className="flex items-center gap-1 [direction:ltr]"
        aria-label={`${normalizedCount} ستاره از ۵`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <LinearStar
            aria-hidden="true"
            className={`h-5 w-5 ${star <= normalizedCount ? "text-warning" : "text-outline"}`}
            innerColor={star <= normalizedCount ? "currentColor" : "transparent"}
            key={star}
          />
        ))}
      </div>
    </div>
  );
}

export { FormattedDetailValueView, PropertyGrid } from "./components/PropertyGrid";
