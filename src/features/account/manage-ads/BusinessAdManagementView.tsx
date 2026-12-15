import { Link, useLocation, useNavigate } from "react-router";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { TopBar } from "../../../shared/components/TopBar";
import { Typography } from "../../../shared/ui/Typography";
import { Button } from "../../../shared/ui/Button";
import LinearCancelCircle from "../../../shared/icons/LinearCancelCircle";
import LinearCancelSmall from "../../../shared/icons/LinearCancelSmall";
import LinearFilterHorizontal from "../../../shared/icons/LinearFilterHorizontal";
import LinearAnalytict from "../../../shared/icons/LinearAnalytics";
import {
  REAL_ESTATE_CONSULTANT,
  REAL_ESTATE_MANAGER,
} from "../../../shared/constants/roles.constants";
import { AdCardSkeleton } from "../../advertisements/components/AdCardSkeleton";
import { SearchIcon } from "../adManagement/AdManagementIcons";
import { ConsultantAdCard } from "../adManagement/ConsultantAdCard";
import {
  adManagementPaths,
  adManagementPropertyTypeLabels,
  getAdEditPath,
  getAdStatePath,
} from "../adManagement/adManagementData";
import { AccountMyAdsEmptyState } from "../accountPageViews";
import { DeleteAdBottomSheet } from "../components/DeleteAdBottomSheet";
import { AssignedConsultantAdCard } from "./AssignedConsultantAdCard";
import {
  getAssignmentCountdown,
  getFilterPropertyTypes,
  getTransactionLabel,
} from "./businessAdFilters";
import { useBusinessAdManagement } from "./useBusinessAdManagement";
import { useManageAdsScrollRestoration } from "./useManageAdsScrollRestoration";

export function BusinessAdManagementView() {
  const {
    activeAdvertisements,
    activeFiltersPresent,
    activeRole,
    activeTab,
    assignedAdvertisements,
    assignedTab,
    assignmentsQuery,
    canAccessAssignments,
    deletingAdId,
    filters,
    handleConfirmDelete,
    handleOpenDelete,
    isConsultant,
    isDeleting,
    isSearching,
    loadMoreRef,
    preloadIndex,
    scopedFilters,
    searchQuery,
    setActiveTab,
    setDeletingAdId,
    setFilters,
    setIsSearching,
    setSearchQuery,
    setShowMineOnly,
    showMineOnly,
    adsQuery,
  } = useBusinessAdManagement();

  const navigate = useNavigate();
  const location = useLocation();
  const manageAdsReturnUrl = `${adManagementPaths.root}${location.search}`;
  const hasAnyFilter = activeFiltersPresent || (!assignedTab && !isConsultant && showMineOnly);
  const filterLabel = "فیلتر";
  const selectedPropertyTypes = getFilterPropertyTypes(scopedFilters);

  const activeItemsReady = assignedTab
    ? !assignmentsQuery.isLoading && assignedAdvertisements.length > 0
    : !adsQuery.isLoading && activeAdvertisements.length > 0;
  const scrollRef = useManageAdsScrollRestoration(
    `manage-ads:business:${activeTab}`,
    activeItemsReady,
  );

  return (
    <PageFrame
      className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar
        backTo={isSearching ? undefined : "/account"}
        onBack={
          isSearching
            ? () => {
                setIsSearching(false);
                setSearchQuery("");
              }
            : () => navigate("/account", { replace: true })
        }
        centerClassName="px-0"
        centerSlot={
          isSearching ? (
            <div className="border-outline bg-surface flex h-10 w-full items-center rounded-xl border px-3 [direction:rtl]">
              <input
                autoFocus
                className="text-on-surface placeholder:text-on-surface-variant-low min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-sm font-normal outline-none"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در آگهی‌ها..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <Button unstyled aria-label="پاک کردن" className="text-on-surface-variant-low grid h-6 w-6 shrink-0 place-items-center" onClick={() => setSearchQuery("")} type="button">
                  <LinearCancelCircle className="h-5 w-5" />
                </Button>
              ) : null}
            </div>
          ) : (
            <Typography as="h1" variant="title" size="medium" weight="semibold" className="text-on-surface m-0 truncate text-right text-base leading-6 font-semibold">
              مدیریت آگهی‌ها
            </Typography>
          )
        }
        className="bg-surface-container"
        startSlot={
          isSearching ? undefined : (
            <>
              <Button unstyled aria-label="جستجو" className="text-on-surface focus-visible:outline-primary/40 grid h-12 w-12 place-items-center rounded-full" onClick={() => setIsSearching(true)} type="button">
                <SearchIcon className="h-6 w-6" />
              </Button>
              <Button unstyled aria-label="نمودارها و گزارش‌ها" className="text-on-surface focus-visible:outline-primary/40 grid h-12 w-12 place-items-center rounded-full" onClick={() => navigate("/account/dashboard/charts")} type="button">
                <LinearAnalytict className="h-6 w-6" />
              </Button>
            </>
          )
        }
      />

      {canAccessAssignments ? (
        <section className="bg-surface-container shrink-0 px-4 py-2" aria-label="بخش‌های مدیریت آگهی">
          <div className="border-outline bg-surface grid h-10 grid-cols-2 overflow-hidden rounded-xl border [direction:rtl]">
            <Button unstyled className={`text-base leading-6 font-medium ${activeTab === "active" ? "bg-primary-container text-primary font-semibold" : "text-on-surface-variant"}`} onClick={() => setActiveTab("active")} type="button">
              آگهی‌ها
            </Button>
            <Button unstyled className={`text-base leading-6 font-medium ${activeTab === "status" ? "bg-primary-container text-primary font-semibold" : "text-on-surface-variant"}`} onClick={() => setActiveTab("status")} type="button">
              تخصیصی‌ها
            </Button>
          </div>
        </section>
      ) : null}

      <div className="border-outline bg-surface shrink-0 border-b">
        <section
          aria-label="فیلترهای مدیریت آگهی"
          className="mr-4 flex items-center gap-2 overflow-x-auto py-2 pl-4 [direction:rtl]"
        >
          <Link
            className={`relative inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2 no-underline ${
              hasAnyFilter
                ? "border-primary bg-primary-container text-primary"
                : "border-outline bg-surface text-on-surface-variant"
            }`}
            state={{
              filters: scopedFilters,
              onlyMine: assignedTab || isConsultant ? false : showMineOnly,
              tab: activeTab,
            }}
            to={adManagementPaths.filter}
          >
            <LinearFilterHorizontal className="h-4 w-4 shrink-0" />
            <Typography as="span" variant="label" size="medium" weight="medium">
              {filterLabel}
            </Typography>
          </Link>

          {!assignedTab && !isConsultant && showMineOnly ? (
            <Button
              unstyled
              aria-label="حذف فیلتر آگهی من"
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              onClick={() => setShowMineOnly(false)}
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                آگهی من
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ) : null}

          {!assignedTab && scopedFilters.leadVisit ? (
            <Button
              unstyled
              aria-label="حذف فیلتر بازدید سرنخ"
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              onClick={() => setFilters({ ...filters, leadVisit: undefined })}
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                بازدید سرنخ
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ) : null}

          {scopedFilters.neighborhoods.map((n) => (
            <Button
              unstyled
              aria-label={`حذف فیلتر ${n.name}`}
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              key={n.id}
              onClick={() =>
                setFilters({
                  ...filters,
                  neighborhoods: filters.neighborhoods.filter((item) => item.id !== n.id),
                })
              }
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                {n.name}
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ))}

          {scopedFilters.transaction ? (
            <Button
              unstyled
              aria-label={`حذف فیلتر ${getTransactionLabel(scopedFilters.transaction)}`}
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              onClick={() =>
                setFilters({
                  ...filters,
                  propertyType: undefined,
                  propertyTypes: undefined,
                  transaction: undefined,
                })
              }
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                {getTransactionLabel(scopedFilters.transaction)}
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ) : null}

          {selectedPropertyTypes.map((pt) => (
            <Button
              unstyled
              aria-label={`حذف فیلتر ${adManagementPropertyTypeLabels[pt]}`}
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              key={pt}
              onClick={() => {
                const nextPropertyTypes = selectedPropertyTypes.filter((item) => item !== pt);
                setFilters({
                  ...filters,
                  propertyType: nextPropertyTypes[0],
                  propertyTypes: nextPropertyTypes.length ? nextPropertyTypes : undefined,
                });
              }}
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                {adManagementPropertyTypeLabels[pt]}
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ))}

          {!assignedTab && filters.status ? (
            <Button
              unstyled
              aria-label={`حذف فیلتر ${filters.status}`}
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              onClick={() => setFilters({ ...filters, status: undefined })}
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                {filters.status}
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ) : null}

          {!assignedTab && filters.publisher ? (
            <Button
              unstyled
              aria-label={`حذف فیلتر ${filters.publisher}`}
              className="border-primary bg-primary-container text-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2"
              onClick={() => setFilters({ ...filters, publisher: undefined })}
              type="button"
            >
              <Typography as="span" variant="label" size="medium" weight="medium">
                {filters.publisher}
              </Typography>
              <LinearCancelSmall className="h-5 w-5 shrink-0" />
            </Button>
          ) : null}
        </section>
      </div>

      <main ref={scrollRef} className={`flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto ${(assignedTab ? !assignmentsQuery.isLoading && !assignmentsQuery.isError && assignedAdvertisements.length === 0 : !adsQuery.isLoading && !adsQuery.isError && activeAdvertisements.length === 0) ? "bg-surface" : "bg-surface-container pb-4"}`}>
        <div className={(assignedTab ? !assignmentsQuery.isLoading && !assignmentsQuery.isError && assignedAdvertisements.length === 0 : !adsQuery.isLoading && !adsQuery.isError && activeAdvertisements.length === 0) ? "bg-surface flex min-h-0 flex-1 flex-col" : assignedTab ? "space-y-3 pb-4" : "space-y-2"}>
          {assignedTab ? (
            assignmentsQuery.isLoading ? (
              <>{Array.from({ length: 3 }).map((_, i) => <AdCardSkeleton key={i} variant="assigned" />)}</>
            ) : assignmentsQuery.isError ? (
              <div className="bg-surface text-on-surface-variant-low mx-4 rounded-2xl px-4 py-8 text-center text-sm leading-6">دریافت آگهی‌های تخصیصی با خطا مواجه شد.</div>
            ) : assignedAdvertisements.length > 0 ? (
              assignedAdvertisements.map(({ ad, assignment }, i) => (
                <AssignedConsultantAdCard ad={ad} assignment={assignment} countdown={getAssignmentCountdown(assignment)} key={assignment.id} loadMoreRef={i === preloadIndex ? loadMoreRef : undefined} />
              ))
            ) : (
              <AccountMyAdsEmptyState filterLabel="همه" mode="compact" showAction={false} />
            )
          ) : adsQuery.isLoading ? (
            <>{Array.from({ length: 3 }).map((_, i) => <AdCardSkeleton key={i} variant="management" />)}</>
          ) : adsQuery.isError ? (
            <div className="bg-surface text-on-surface-variant-low mx-4 rounded-2xl px-4 py-8 text-center text-sm leading-6">دریافت آگهی‌ها با خطا مواجه شد.</div>
          ) : activeAdvertisements.length > 0 ? (
            activeAdvertisements.map(({ card, sourceAd, statusInfo }, i) => {
              const isIncomplete = statusInfo.key === "incomplete";
              const isNonNavigable = isIncomplete || statusInfo.key === "incomplete_deleted";
              const dest = isIncomplete
                ? getAdEditPath(card.id, manageAdsReturnUrl, sourceAd ?? card)
                : getAdStatePath(card.id);
              const destState = isIncomplete
                ? {
                    card,
                    ad: sourceAd,
                    editReturnTo: manageAdsReturnUrl,
                    isEditMode: true,
                    returnTo: manageAdsReturnUrl,
                    tab: activeTab,
                  }
                : { card, ad: sourceAd, returnTo: manageAdsReturnUrl, tab: activeTab };
              const roleType = activeRole === REAL_ESTATE_MANAGER ? "agency" : activeRole === REAL_ESTATE_CONSULTANT ? "agent_in_agency" : "agent";
              return (
                <div key={String(sourceAd.id ?? sourceAd._id ?? card.id)} ref={i === preloadIndex ? loadMoreRef : undefined}>
                  <ConsultantAdCard
                    ad={card}
                    editTo={isIncomplete ? dest : undefined}
                    onDeleteIncomplete={isIncomplete ? (e) => handleOpenDelete(String(sourceAd.id ?? sourceAd._id ?? card.id), e) : undefined}
                    roleType={roleType}
                    showStatusBadge
                    sourceAd={sourceAd}
                    state={destState}
                    statusKey={statusInfo.key}
                    statusLabel={sourceAd.status_label || statusInfo.label}
                    to={isNonNavigable ? undefined : dest}
                  />
                </div>
              );
            })
          ) : (
            <AccountMyAdsEmptyState filterLabel="همه" mode="compact" />
          )}
          {(assignedTab ? assignmentsQuery.isFetchingNextPage : adsQuery.isFetchingNextPage) ? <AdCardSkeleton variant={assignedTab ? "assigned" : "management"} /> : null}
        </div>
      </main>

      <DeleteAdBottomSheet isDeleting={isDeleting} isOpen={Boolean(deletingAdId)} onClose={() => !isDeleting && setDeletingAdId(null)} onConfirm={handleConfirmDelete} />
    </PageFrame>
  );
}
