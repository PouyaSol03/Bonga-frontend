import { useMemo, useState } from "react";

import { PageFrame } from "../../../shared/layout/PageFrame";
import { SearchEmptyState } from "../../../shared/components/SearchEmptyState";
import { TopBar } from "../../../shared/components/TopBar";
import { SearchInputBar } from "../../../shared/ui/SearchBar";
import { useMyAdsInfiniteQuery } from "../api/account.hooks";
import { useAgencyAdvertiseAssignmentsInfiniteQuery } from "../../advertisements/api/agency-advertise-assignment.hooks";
import { mapAdvertisementToAdCard } from "../../advertisements/api/advertisement.service";
import { ConsultantAdCard } from "./ConsultantAdCard";
import { adManagementPaths, getAdManagementRouteState } from "./adManagementData";

export function IndependentConsultantAdSearchPage() {
  const tab = getAdManagementRouteState().tab ?? "active";
  const isAssignedTab = tab === "status";
  const activeAdsQuery = useMyAdsInfiniteQuery({ perPage: 100, type: "active" });
  const assignmentsQuery = useAgencyAdvertiseAssignmentsInfiniteQuery({
    enabled: isAssignedTab,
    perPage: 100,
    status: "pending",
  });
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim();
  const ads = useMemo(() => {
    if (isAssignedTab) {
      return (assignmentsQuery.data?.pages ?? [])
        .flatMap((page) => page.data)
        .flatMap((assignment, index) =>
          assignment.advertise
            ? [
                {
                  ...mapAdvertisementToAdCard(assignment.advertise, index),
                  id: assignment.advertiseId,
                },
              ]
            : [],
        );
    }

    return (activeAdsQuery.data?.pages ?? [])
      .flatMap((page) => page.data)
      .map((ad, index) => mapAdvertisementToAdCard(ad, index));
  }, [activeAdsQuery.data, assignmentsQuery.data, isAssignedTab]);
  const matchedAds =
    normalizedQuery.length === 0
      ? []
      : ads.filter((ad) =>
          [ad.title, ad.area, ad.rooms, ad.year, ad.timeAndLocation]
            .join(" ")
            .includes(normalizedQuery),
        );
  const isLoading = isAssignedTab ? assignmentsQuery.isLoading : activeAdsQuery.isLoading;
  const isError = isAssignedTab ? assignmentsQuery.isError : activeAdsQuery.isError;

  return (
    <PageFrame
      className="bg-surface relative flex min-h-0 flex-col overflow-hidden"
      variant="flush"
    >
      <TopBar
        backState={{ tab }}
        backTo={adManagementPaths.root}
        className="[&_a]:text-on-surface-variant"
        centerSlot={
          <SearchInputBar
            aria-label="جستجوی آگهی"
            autoFocus
            compact
            containerClassName="border-0 bg-transparent px-0"
            inputClassName="text-base font-semibold caret-primary"
            inputMode="search"
            onValueChange={setQuery}
            showSearchIcon={false}
            type="search"
            value={query}
          />
        }
      />

      <main className="bg-surface-container flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        {normalizedQuery.length > 0 ? (
          isLoading ? (
            <div className="text-on-surface-variant-low flex min-h-0 flex-1 items-center justify-center px-4 text-center text-sm">
              در حال دریافت آگهی‌ها...
            </div>
          ) : isError ? (
            <div className="text-on-surface-variant-low flex min-h-0 flex-1 items-center justify-center px-4 text-center text-sm">
              دریافت آگهی‌ها با خطا مواجه شد.
            </div>
          ) : matchedAds.length > 0 ? (
            <div className="space-y-2">
              {matchedAds.map((ad, index) => (
                <ConsultantAdCard ad={ad} key={`${ad.id}-${index}`} />
              ))}
            </div>
          ) : (
            <SearchEmptyState />
          )
        ) : null}
      </main>
    </PageFrame>
  );
}
