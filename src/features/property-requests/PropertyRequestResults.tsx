import { useEffect, useMemo, useState } from "react";

import LinearAdvertisiment from "../../shared/icons/LinearAdvertisiment";
import LinearDelete from "../../shared/icons/LinearDelete";
import LinearRefresh from "../../shared/icons/LinearRefresh";
import { AdCard } from "../advertisements/components/AdCard";
import type { AdvertisementItem } from "../advertisements/api/advertisement.service";
import { useAdvertisementListQuery } from "../advertisements/api/advertisement.hooks";
import { usePropertyRequestMatchesQuery } from "./api/property-request.hooks";
import { mapAdvertisementToAdCard } from "../advertisements/api/advertisement.service";
import {
  createPropertyRequestAdvertisementParams,
  type PropertySearchRequest,
} from "./api/property-request.service";
import { RequestResultImageMeta } from "./RequestResultImageMeta";
import { Typography } from "../../shared/ui/Typography";
import { Button } from "../../shared/ui/Button";

export type PropertyRequestResultsStatus = {
  isError: boolean;
  isLoading: boolean;
  requestId: string;
  visibleCount: number;
};

type PropertyRequestResultsProps = {
  bare?: boolean;
  className?: string;
  compact?: boolean;
  /** Prefetched matches. When set, the component renders them and runs no query. */
  externalResults?: { ads: AdvertisementItem[] };
  hideWhenEmpty?: boolean;
  maxResults?: number;
  onStatusChange?: (status: PropertyRequestResultsStatus) => void;
  request: PropertySearchRequest;
  resultSource?: "matches" | "search";
  showDismissAction?: boolean;
  showHeading?: boolean;
};

export function PropertyRequestResults({
  bare = false,
  className = "",
  compact = false,
  externalResults,
  hideWhenEmpty = false,
  maxResults = 4,
  onStatusChange,
  request,
  resultSource = "matches",
  showDismissAction = false,
  showHeading = true,
}: PropertyRequestResultsProps) {
  const useMatchesEndpoint = resultSource === "matches";
  const externalAds = externalResults?.ads;
  const searchParams = useMemo(
    () =>
      useMatchesEndpoint || externalAds
        ? null
        : createPropertyRequestAdvertisementParams(request, maxResults),
    [externalAds, maxResults, request, useMatchesEndpoint],
  );
  const searchQuery = useAdvertisementListQuery(searchParams);
  const matchesQuery = usePropertyRequestMatchesQuery(
    request.id,
    1,
    maxResults,
    useMatchesEndpoint && !externalAds,
  );
  const query = useMatchesEndpoint ? matchesQuery : searchQuery;
  const isLoading = externalAds ? false : query.isLoading;
  const isError = externalAds ? false : query.isError;
  const resultItems = externalAds
    ? externalAds
    : useMatchesEndpoint
      ? matchesQuery.data?.data
      : searchQuery.data?.data;
  const ads = useMemo(
    () =>
      (resultItems ?? [])
        .slice(0, maxResults)
        .map((item, index) => mapAdvertisementToAdCard(item, index)),
    [maxResults, resultItems],
  );
  const [dismissedAdIds, setDismissedAdIds] = useState<Set<string>>(() => new Set());
  const visibleAds = useMemo(
    () => ads.filter((ad) => !dismissedAdIds.has(String(ad.id))),
    [ads, dismissedAdIds],
  );

  useEffect(() => {
    onStatusChange?.({
      isError: query.isError,
      isLoading: query.isLoading,
      requestId: request.id,
      visibleCount: visibleAds.length,
    });
  }, [onStatusChange, query.isError, query.isLoading, request.id, visibleAds.length]);

  if (hideWhenEmpty && !isLoading && !isError && visibleAds.length === 0) {
    return null;
  }

  return (
    <section
      className={`${bare ? "" : compact ? "border-outline border-t pt-3" : "border-outline bg-surface rounded-2xl border p-4"} ${className}`}
      aria-label={`نتایج درخواست ${request.title}`}
    >
      {showHeading ? (
        <div className="flex items-center justify-between gap-3">
          <div className="text-on-surface flex min-w-0 items-center gap-2">
            <LinearAdvertisiment className="text-primary h-5 w-5 shrink-0" />
            <Typography
              as="h2"
              variant="title"
              size="small"
              weight="semibold"
              className="m-0 truncate text-sm font-bold"
            >
              نتیجه درخواست
            </Typography>
          </div>

          {!isLoading && !isError ? (
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="medium"
              className={`inline-flex h-6 shrink-0 items-center rounded-md px-2 text-[11px] font-medium ${
                visibleAds.length
                  ? "bg-tertiary/10 text-tertiary"
                  : "bg-surface-container-high text-on-surface-variant-low"
              }`}
            >
              {visibleAds.length ? "نتیجه یافت شد" : "بدون نتیجه"}
            </Typography>
          ) : null}
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-3 space-y-2" aria-live="polite">
          <div className="bg-surface-container-high h-4 w-36 animate-pulse rounded" />
          <div className="bg-surface-container-high h-28 animate-pulse rounded-2xl" />
        </div>
      ) : null}

      {isError ? (
        <div className="bg-error/10 text-error mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm">
          <Typography as="span" variant="body" size="medium" weight="regular">
            بررسی نتیجه این درخواست با خطا مواجه شد.
          </Typography>
          <Button
            unstyled
            className="border-error/30 bg-surface text-error inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition"
            onClick={() => void query.refetch()}
            type="button"
          >
            <LinearRefresh className="h-4 w-4" />
            تلاش دوباره
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError && visibleAds.length === 0 ? (
        <Typography
          as="p"
          variant="body"
          size="medium"
          weight="medium"
          className="bg-surface-variant text-on-surface-variant-low m-0 mx-auto mt-3 w-full rounded-xl px-4 py-4 text-center text-sm leading-6 font-medium"
        >
          نتیجه ای برای این درخواست وجود ندارد
        </Typography>
      ) : null}

      {!isLoading && !isError && visibleAds.length > 0 ? (
        <div
          className={`${showHeading ? "mt-3" : ""} bg-surface-variant grid gap-2 ${
            compact ? "grid-cols-1" : "grid-cols-1 xl:grid-cols-2"
          }`}
        >
          {visibleAds.map((ad) => (
            <AdCard
              ad={ad}
              className="bg-surface overflow-hidden"
              imageAction={
                showDismissAction ? (
                  <Button
                    unstyled
                    aria-label={`حذف ${ad.title} از نتایج`}
                    className="bg-surface text-on-surface-variant focus-visible:outline-primary/25 active:bg-surface-container-high absolute top-2 left-2 z-3 grid h-9 w-9 place-items-center rounded-lg shadow-sm focus-visible:outline-3 focus-visible:outline-offset-[-3px]"
                    onClick={() =>
                      setDismissedAdIds((current) => {
                        const next = new Set(current);
                        next.add(String(ad.id));
                        return next;
                      })
                    }
                    type="button"
                  >
                    <LinearDelete className="h-5 w-5" />
                  </Button>
                ) : undefined
              }
              imageMeta={<RequestResultImageMeta imageCount={ad.imageCount} />}
              key={ad.id}
              showAgency={false}
              showBadges={false}
              to={`/ads/${ad.id}`}
              variant="requestResult"
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
