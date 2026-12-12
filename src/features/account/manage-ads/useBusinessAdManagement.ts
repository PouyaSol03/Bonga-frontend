import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { getApiErrorMessage, isForbiddenApiError } from "../../../shared/api/api";
import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
} from "../../../shared/constants/roles.constants";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { useToast } from "../../../shared/hooks/useToast";
import { useDeleteAdvertisementMutation } from "../../advertisements/api/advertisement.hooks";
import { useAgencyAdvertiseAssignmentsInfiniteQuery } from "../../advertisements/api/agency-advertise-assignment.hooks";
import {
  getAdvertisementPublisherName,
  mapAdvertisementToAdCard,
} from "../../advertisements/api/advertisement.service";
import {
  getAdManagementRouteState,
  type AdManagementFilters,
  type AdsTab,
} from "../adManagement/adManagementData";
import { useMyAdsInfiniteQuery } from "../api/account.hooks";
import { getMyAdStatusInfo } from "../myAdsStatus";
import {
  emptyBusinessFilters,
  getScopedFilters,
  hasActiveFilters,
  isAssignedTab,
  mapAssignmentToAd,
  mapStatusToApiType,
  matchesAdFilters,
} from "./businessAdFilters";

const assignmentPageSize = 20;
const loadMoreRemainingCount = 10;

const BUSINESS_FILTERS_STORAGE_KEY = "bonga:manage-ads:business-state";

type StoredBusinessState = {
  filters?: AdManagementFilters;
  onlyMine?: boolean;
  tab?: AdsTab;
};

function readStoredBusinessState(): StoredBusinessState {
  try {
    const raw = sessionStorage.getItem(BUSINESS_FILTERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredBusinessState) : {};
  } catch {
    return {};
  }
}

export function useBusinessAdManagement() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const routeState = useMemo(() => getAdManagementRouteState(location.state), [location.state]);
  const activeRole = useActiveAuthRole();
  const canAccessAssignments = activeRole !== INDEPENDENT_CONSULTANT;

  const [localTab, setActiveTab] = useState<AdsTab | null>(null);
  const [localMineOnly, setShowMineOnly] = useState<boolean | null>(null);
  const [localFilters, setFilters] = useState<AdManagementFilters | null>(null);
  const [prevKey, setPrevKey] = useState(location.key);

  if (prevKey !== location.key) {
    setPrevKey(location.key);
    if (localFilters !== null) setFilters(null);
    if (localMineOnly !== null) setShowMineOnly(null);
    if (localTab !== null) setActiveTab(null);
  }

  const isConsultant =
    activeRole === REAL_ESTATE_CONSULTANT || activeRole === INDEPENDENT_CONSULTANT;
  const urlState = useMemo<StoredBusinessState>(() => {
    try {
      const rawFilters = searchParams.get("filters");
      const tabParam = searchParams.get("tab") as AdsTab | null;
      const onlyMineParam = searchParams.get("onlyMine");
      return {
        filters: rawFilters ? (JSON.parse(rawFilters) as AdManagementFilters) : undefined,
        tab: tabParam ?? undefined,
        onlyMine: onlyMineParam === "1" ? true : onlyMineParam === "0" ? false : undefined,
      };
    } catch {
      return {};
    }
  }, [searchParams]);

  const storedState = useMemo(() => readStoredBusinessState(), []);
  const activeTab =
    localTab ??
    (canAccessAssignments
      ? (routeState.tab ?? urlState.tab ?? storedState.tab ?? "active")
      : "active");
  const showMineOnly = isConsultant
    ? false
    : (localMineOnly ?? routeState.onlyMine ?? urlState.onlyMine ?? storedState.onlyMine ?? false);
  const filters =
    localFilters ?? routeState.filters ?? urlState.filters ?? storedState.filters ?? emptyBusinessFilters;

  useEffect(() => {
    try {
      sessionStorage.setItem(
        BUSINESS_FILTERS_STORAGE_KEY,
        JSON.stringify({ filters, onlyMine: showMineOnly, tab: activeTab }),
      );
    } catch {
      // ignore storage errors
    }

    const nextParams = new URLSearchParams(searchParams);
    if (activeTab && activeTab !== "active") nextParams.set("tab", activeTab);
    else nextParams.delete("tab");

    if (showMineOnly) nextParams.set("onlyMine", "1");
    else nextParams.delete("onlyMine");

    const hasFilters =
      Boolean(filters.transaction) ||
      Boolean(filters.propertyType) ||
      Boolean(filters.propertyTypes?.length) ||
      Boolean(filters.neighborhoods?.length) ||
      Boolean(filters.status) ||
      Boolean(filters.publisher) ||
      Boolean(filters.leadVisit);

    if (hasFilters) nextParams.set("filters", JSON.stringify(filters));
    else nextParams.delete("filters");

    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [activeTab, filters, searchParams, setSearchParams, showMineOnly]);

  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery.trim(), 300);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const assignedTab = isAssignedTab(activeTab);
  const scopedFilters = getScopedFilters(filters, activeTab);
  const activeFiltersPresent = hasActiveFilters(scopedFilters, activeTab);

  const assignmentsQuery = useAgencyAdvertiseAssignmentsInfiniteQuery({
    enabled: canAccessAssignments && assignedTab,
    perPage: assignmentPageSize,
    status: "pending",
  });
  const adsQuery = useMyAdsInfiniteQuery({
    isMine: showMineOnly ? true : undefined,
    leadVisit: scopedFilters.leadVisit ? true : undefined,
    neighborhoods: scopedFilters.neighborhoods,
    perPage: assignmentPageSize,
    propertyType: scopedFilters.propertyType,
    propertyTypes: scopedFilters.propertyTypes,
    publisher: scopedFilters.publisher,
    search: isSearching && debouncedSearchQuery ? debouncedSearchQuery : undefined,
    transaction: scopedFilters.transaction,
    type: mapStatusToApiType(scopedFilters.status),
  });

  const [deletingAdId, setDeletingAdId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();
  const deleteMutation = useDeleteAdvertisementMutation();

  const handleOpenDelete = (targetAdId: string, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    setDeletingAdId(targetAdId);
  };

  const handleConfirmDelete = async () => {
    if (!deletingAdId) return;
    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync({
        advertiseId: deletingAdId,
        deleteReasonId: "other",
        description: "حذف آگهی نیمه کاره",
      });
      showToast("آگهی با موفقیت حذف شد.", undefined, "success");
      setDeletingAdId(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "حذف آگهی با خطا مواجه شد."), "خطا", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const assignmentItems = useMemo(
    () => assignmentsQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [assignmentsQuery.data],
  );
  const assignedAdvertisements = useMemo(
    () =>
      assignmentItems
        .map((assignment, index) => ({
          ad: mapAssignmentToAd(assignment, index),
          assignment,
        }))
        .filter(({ ad, assignment }) =>
          matchesAdFilters(
            ad,
            scopedFilters,
            true,
            undefined,
            assignment.advertise ?? (assignment as unknown as Record<string, unknown>),
          ),
        )
        .filter(({ ad }) => {
          if (!isSearching || !debouncedSearchQuery) return true;
          const q = debouncedSearchQuery.toLowerCase();
          return Boolean(ad.title && ad.title.toLowerCase().includes(q));
        }),
    [assignmentItems, scopedFilters, isSearching, debouncedSearchQuery],
  );

  const activeAdvertisements = useMemo(
    () =>
      (adsQuery.data?.pages ?? [])
        .flatMap((page) => page.data)
        .map((sourceAd, index) => {
          const statusInfo = getMyAdStatusInfo(sourceAd);
          const card = {
            ...mapAdvertisementToAdCard(sourceAd, index),
            publisher: getAdvertisementPublisherName(sourceAd),
            status: sourceAd.status_label || statusInfo.label,
          };
          return { card, sourceAd, statusInfo };
        })
        .filter(({ card, sourceAd, statusInfo }) => {
          if (showMineOnly && sourceAd.is_mine === false) return false;
          if (
            scopedFilters.leadVisit &&
            ((sourceAd as Record<string, unknown>).lead_visit === false ||
              (sourceAd as Record<string, unknown>).has_lead_visit === false)
          ) {
            return false;
          }
          return matchesAdFilters(card, scopedFilters, false, statusInfo.key, sourceAd);
        }),
    [adsQuery.data, scopedFilters, showMineOnly],
  );

  const visibleCount = assignedTab ? assignedAdvertisements.length : activeAdvertisements.length;
  const preloadIndex = Math.max(visibleCount - loadMoreRemainingCount - 1, 0);

  const loadMoreRef = (node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    const targetQuery = assignedTab ? assignmentsQuery : adsQuery;
    if (!node || !targetQuery.hasNextPage || targetQuery.isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        void targetQuery.fetchNextPage();
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(node);
    observerRef.current = observer;
  };

  useEffect(() => () => observerRef.current?.disconnect(), []);

  useEffect(() => {
    if (adsQuery.isError && isForbiddenApiError(adsQuery.error)) {
      navigate("/403", { replace: true });
    }
  }, [adsQuery.isError, adsQuery.error, navigate]);

  useEffect(() => {
    if (assignedTab && assignmentsQuery.isError && isForbiddenApiError(assignmentsQuery.error)) {
      navigate("/403", { replace: true });
    }
  }, [assignedTab, assignmentsQuery.isError, assignmentsQuery.error, navigate]);

  return {
    activeAdvertisements, activeFiltersPresent, activeRole, activeTab,
    assignedAdvertisements, assignedTab, assignmentsQuery, canAccessAssignments,
    deletingAdId, filters, handleConfirmDelete, handleOpenDelete, isConsultant, isDeleting,
    isSearching, loadMoreRef, preloadIndex, scopedFilters, searchQuery,
    setActiveTab, setDeletingAdId, setFilters, setIsSearching, setSearchQuery, setShowMineOnly,
    showMineOnly, adsQuery,
  };
}
