import { useEffect, useMemo } from "react";

import { SearchEmptyState } from "../../../../shared/components/SearchEmptyState";
import LinearRefresh from "../../../../shared/icons/LinearRefresh";
import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";
import { PropertyRequestResults } from "../../PropertyRequestResults";
import type { AdvertisementItem } from "../../../advertisements/api/advertisement.service";
import type { PropertySearchRequest } from "../../api/property-request.service";
import { usePropertyRequestMatchesListInfiniteQuery } from "../../api/property-request.hooks";
import type { RequestFilterId } from "../types";
import {
  CriteriaRequestsSkeleton,
  EmptyRequestState,
} from "./RequestManagementSkeletons";

export function RequestResultsTab({
  activeFilterId,
  errorDescription,
  errorTitle,
  filteredRequests,
  isError,
  isLoading,
  variant,
}: {
  activeFilterId: RequestFilterId;
  errorDescription: string;
  errorTitle: string;
  filteredRequests: PropertySearchRequest[];
  isError: boolean;
  isLoading: boolean;
  variant: "account" | "default";
}) {
  // One paginated matches call for the whole tab. The card must not call this itself.
  const matchesQuery = usePropertyRequestMatchesListInfiniteQuery(20, filteredRequests.length > 0);
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = matchesQuery;
  const groups = useMemo(
    () => matchesQuery.data?.pages.flatMap((page) => page.groups) ?? [],
    [matchesQuery.data],
  );

  // Load every page so requests whose matches sit on later pages still find them.
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !matchesQuery.isError) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, matchesQuery.isError]);

  const { allAds, adsByRequest } = useMemo(() => {
    const seen = new Set<string>();
    const all: AdvertisementItem[] = [];
    const byRequest = new Map<string, AdvertisementItem[]>();

    groups.forEach((group) => {
      group.ads.forEach((ad, index) => {
        const key = String(ad.id ?? ad._id ?? `${group.requestId}-${index}`);

        // An ad can match several requests: add it to each group before the global dedupe.
        if (group.requestId) {
          const list = byRequest.get(group.requestId) ?? [];
          if (!list.some((item) => String(item.id ?? item._id) === key)) {
            list.push(ad);
          }
          byRequest.set(group.requestId, list);
        }

        if (seen.has(key)) return;
        seen.add(key);
        all.push(ad);
      });
    });

    return { adsByRequest: byRequest, allAds: all };
  }, [groups]);

  const selectedAds =
    activeFilterId === "all" || adsByRequest.size === 0
      ? allAds
      : (adsByRequest.get(activeFilterId) ?? []);
  const displayRequest =
    filteredRequests.find((request) => request.id === activeFilterId) ?? filteredRequests[0];

  if (isLoading) {
    return <CriteriaRequestsSkeleton />;
  }

  if (isError) {
    return (
      <EmptyRequestState
        description={errorDescription}
        title={errorTitle}
        variant={variant}
      />
    );
  }

  if (
    filteredRequests.length > 0 &&
    (matchesQuery.isLoading || (isFetchingNextPage && selectedAds.length === 0))
  ) {
    return <CriteriaRequestsSkeleton />;
  }

  if (matchesQuery.isError) {
    return (
      <div className="bg-surface px-4 py-4">
        <div className="bg-error/10 text-error flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm">
          <Typography as="span" variant="body" size="medium" weight="regular">
            بررسی نتایج درخواست‌ها با خطا مواجه شد.
          </Typography>
          <Button
            unstyled
            className="border-error/30 bg-surface text-error inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition"
            onClick={() => void matchesQuery.refetch()}
            type="button"
          >
            <LinearRefresh className="h-4 w-4" />
            تلاش دوباره
          </Button>
        </div>
      </div>
    );
  }

  // If the API sends no request id, show the one matches list instead of a false empty state.
  const showResultsEmpty =
    filteredRequests.length === 0 || (selectedAds.length === 0 && !isFetchingNextPage);

  return (
    <div className={showResultsEmpty ? "bg-surface" : "bg-surface-container space-y-2"}>
      {displayRequest && selectedAds.length > 0 ? (
        <PropertyRequestResults
          bare
          className="bg-surface pb-5"
          compact
          externalResults={{ ads: selectedAds }}
          hideWhenEmpty
          key={activeFilterId}
          maxResults={selectedAds.length}
          request={displayRequest}
          showDismissAction
          showHeading={false}
        />
      ) : null}
      {showResultsEmpty ? (
        activeFilterId !== "all" ? (
          <SearchEmptyState />
        ) : (
          <EmptyRequestState
            description="پس از ثبت درخواست، نتیجه بررسی‌ها و پاسخ‌های مرتبط از اینجا نمایش داده می‌شود."
            title="هنوز نتیجه‌ای ثبت نشده است"
            variant={variant}
          />
        )
      ) : null}
    </div>
  );
}
