import React from "react";
import { Link } from "react-router";
import LinearImage from "../../../../shared/icons/LinearImage";
import LinearVideo from "../../../../shared/icons/LinearVideo";
import { Typography } from "../../../../shared/ui/Typography";
import { readVideoUrl } from "../../../advertisements/view/details/adMedia";
import { ManagementAdStatusBadge } from "./ManagementAdStatusBadge";
import type { ManagementAdCardProps } from "./types";

type Props = Pick<
  ManagementAdCardProps,
  | "ad"
  | "sourceAd"
  | "roleType"
  | "publisherName"
  | "roleLabel"
  | "statusKey"
  | "statusLabel"
  | "showStatusBadge"
  | "to"
  | "state"
>;

function resolveRoleSubtitle(
  roleType?: Props["roleType"],
  publisherName?: string,
  roleLabel?: string,
  adPublisher?: string,
  adAgency?: string,
  sourceAd?: Record<string, unknown>,
) {
  const pubType = String(
    sourceAd?.publisher_type ?? sourceAd?.owner_type ?? "",
  ).toLowerCase();

  let name = publisherName?.trim() || adPublisher?.trim();
  let role = roleLabel?.trim();

  if (!name && sourceAd) {
    if (pubType === "agent") {
      const agent = (sourceAd.agent ?? sourceAd.consultant) as { name?: string } | undefined;
      name = agent?.name?.trim();
      role = role || "مشاور";
    } else if (pubType === "agency") {
      const agency = sourceAd.agency as { name?: string } | string | undefined;
      name = typeof agency === "string" ? agency.trim() : agency?.name?.trim();
      role = role || (roleType === "agency" ? "آژانس" : "مدیر آژانس");
    } else if (pubType === "user" || pubType === "personal") {
      const owner = sourceAd.owner_profile as {
        display_name?: string;
        first_name?: string;
        last_name?: string;
      } | undefined;
      name =
        owner?.display_name?.trim() ||
        (owner?.first_name ? `${owner.first_name} ${owner.last_name ?? ""}`.trim() : "") ||
        (typeof sourceAd.owner_name === "string" ? sourceAd.owner_name.trim() : "");
      role = role || "مالک";
    }
  }

  name =
    name ||
    adAgency?.trim() ||
    (roleType === "agency" ? "آژانس املاک" : "مشاور");

  role =
    role ||
    (roleType === "agency" ? "آژانس" : roleType === "agent" ? "مشاور مستقل" : "مشاور");

  return { name, role };
}

export const ManagementAdHeader: React.FC<Props> = ({
  ad,
  sourceAd,
  roleType,
  publisherName,
  roleLabel,
  statusKey,
  statusLabel,
  showStatusBadge = true,
  to,
  state,
}) => {
  const { name, role } = resolveRoleSubtitle(
    roleType,
    publisherName,
    roleLabel,
    ad.agency,
    undefined,
    sourceAd as Record<string, unknown> | undefined,
  );

  const titleNode = (
    <Typography
      as="h3"
      variant="title"
      size="small"
      weight="semibold"
      className="text-on-surface m-0 truncate text-right text-[13px] leading-tight font-bold"
    >
      {ad.title}
    </Typography>
  );

  const sourceRecord = sourceAd as { videos?: unknown; has_video?: unknown } | undefined;
  const hasVideoMedia = Boolean(
    ad.hasVideo ||
      (sourceAd &&
        (Boolean(readVideoUrl(sourceAd)) ||
          (Array.isArray(sourceRecord?.videos) && sourceRecord.videos.length > 0) ||
          sourceRecord?.has_video === true ||
          sourceRecord?.has_video === "true" ||
          sourceRecord?.has_video === 1 ||
          sourceRecord?.has_video === "1")),
  );

  return (
    <div className="flex items-center gap-3 [direction:rtl]">
      <div className="bg-surface-container relative h-20 w-[120px] shrink-0 overflow-hidden rounded-[8px]">
        {hasVideoMedia ? (
          <div className="absolute top-1.5 right-1.5 z-10 inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/65 text-white shadow-sm">
            <LinearVideo className="h-3.5 w-3.5" />
          </div>
        ) : null}
        {ad.imageUrl ? (
          <img
            alt={ad.title}
            className="h-full w-full object-cover"
            loading="lazy"
            src={ad.imageUrl}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const parent = e.currentTarget.parentElement;
              if (parent && !parent.querySelector(".fallback-svg")) {
                const fallback = document.createElement("div");
                fallback.className =
                  "flex h-full w-full items-center justify-center text-on-surface-variant fallback-svg";
                fallback.innerHTML = `<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;
                parent.appendChild(fallback);
              }
            }}
          />
        ) : (
          <div className="text-on-surface-variant flex h-full w-full items-center justify-center">
            <LinearImage className="h-6 w-6" />
          </div>
        )}
      </div>

      <div className="flex h-20 min-w-0 flex-1 flex-col justify-between py-0.5">
        {showStatusBadge ? (
          <div className="flex justify-start">
            <ManagementAdStatusBadge
              label={
                statusLabel ||
                (typeof sourceAd?.status_label === "string"
                  ? sourceAd.status_label
                  : undefined)
              }
              source={sourceAd}
              statusKey={statusKey}
            />
          </div>
        ) : (
          <div />
        )}

        <div className="min-w-0">
          {to ? (
            <Link className="block min-w-0 no-underline" state={state} to={to}>
              {titleNode}
            </Link>
          ) : (
            titleNode
          )}
        </div>

        <div className="text-on-surface-variant flex items-center gap-1.5 text-xs">
          <Typography
            as="span"
            variant="label"
            size="small"
            weight="medium"
            className="text-on-surface max-w-[130px] truncate text-xs font-medium"
          >
            {name}
          </Typography>
          <span className="bg-outline h-2 w-px" />
          <Typography
            as="span"
            variant="label"
            size="small"
            weight="medium"
            className="text-on-surface-variant shrink-0 text-xs"
          >
            {role}
          </Typography>
        </div>
      </div>
    </div>
  );
};
