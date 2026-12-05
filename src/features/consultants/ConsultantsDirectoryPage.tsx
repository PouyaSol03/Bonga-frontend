import { useLocation, useNavigate } from "react-router";
import { PageFrame } from "../../shared/layout/PageFrame";
import { TopBar } from "../../shared/components/TopBar";
import { SEO } from "../../shared/components/SEO";
import { defaultSelectedCity } from "../../shared/lib/selectedCityStorage";
import { clearConsultantsSelectedNeighborhood } from "./consultantsNeighborhoodSelection";
import { AgencyDirectoryMapView } from "./AgencyDirectoryMapView";
import { DirectoryFilterBar } from "./components/DirectoryFilterBar";
import { SearchIcon } from "./components/DirectoryIcons";
import { DirectoryList } from "./components/DirectoryList";
import { DirectoryMapButton } from "./components/DirectoryMapButton";
import { DirectoryModeSheet } from "./components/DirectoryModeSheet";
import { DirectorySortSheet } from "./components/DirectorySortSheet";
import { Typography } from "../../shared/ui/Typography";
import { useConsultantsDirectory } from "./hooks/useConsultantsDirectory";

export function ConsultantsDirectoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const {
    activeQuery,
    agencyDirectoryItems,
    handleModeChange,
    isMapOpen,
    isModeSheetOpen,
    isSortSheetOpen,
    items,
    loadMoreSentinelRef,
    loadMoreTriggerIndex,
    mode,
    navigateToAgency,
    navigateToAgent,
    search,
    selectedCity,
    selectedMapAgencyId,
    selectedNeighborhood,
    selectedSort,
    selectedSortOption,
    setIsMapOpen,
    setIsModeSheetOpen,
    setIsSortSheetOpen,
    setSearch,
    setSelectedMapAgencyId,
    setSelectedNeighborhood,
    setSelectedSort,
  } = useConsultantsDirectory();

  const isConsultant = mode === "consultant";
  const seoTitle = isConsultant
    ? "مشاوران املاک | جستجو و مقایسه مشاوران در نشونو"
    : "آژانس‌های املاک | جستجو و مقایسه آژانس‌ها در نشونو";
  const seoDescription = isConsultant
    ? "فهرست مشاوران املاک در نشونو؛ مشاوران را بر اساس امتیاز، رتبه و محدوده فعالیت بررسی و مقایسه کنید."
    : "فهرست آژانس‌های املاک در نشونو؛ آژانس‌ها را بر اساس امتیاز، رتبه، محدوده فعالیت و آگهی‌های فعال بررسی کنید.";

  const directorySeo = (
    <SEO
      description={seoDescription}
      keywords="مشاور املاک, آژانس املاک, بهترین مشاور املاک, بهترین آژانس املاک, نشونو املاک, neshoono"
      title={seoTitle}
    />
  );

  const searchPlaceholder = mode === "agency" ? "جستجوی آژانس" : "جستجوی مشاور";
  const neighborhoodChipLabel = selectedNeighborhood?.name ?? "محله";

  const openNeighborhoodPage = () => {
    navigate("/consultants/neighborhood", {
      state: { consultantsDirectoryState: { search, selectedSort }, returnTo },
    });
  };

  const clearNeighborhood = () => {
    clearConsultantsSelectedNeighborhood();
    setSelectedNeighborhood(null);
  };

  const handleBack = () => {
    if (returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")) {
      navigate(returnTo, { replace: true });
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate("/home", { replace: true });
  };

  if (isMapOpen && mode === "agency") {
    const mapCenter =
      selectedCity?.latitude !== undefined && selectedCity.longitude !== undefined
        ? { latitude: selectedCity.latitude, longitude: selectedCity.longitude }
        : {
            latitude: defaultSelectedCity.latitude,
            longitude: defaultSelectedCity.longitude,
          };

    return (
      <PageFrame
        className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
        variant="flush"
      >
        {directorySeo}
        <h1 className="sr-only">{seoTitle}</h1>
        <AgencyDirectoryMapView
          center={mapCenter}
          items={agencyDirectoryItems}
          onBack={() => {
            setSelectedMapAgencyId(null);
            setIsMapOpen(false);
          }}
          onOpenAgency={navigateToAgency}
          onOpenList={() => {
            setSelectedMapAgencyId(null);
            setIsMapOpen(false);
          }}
          onSelectAgency={setSelectedMapAgencyId}
          selectedAgencyId={selectedMapAgencyId}
        />
      </PageFrame>
    );
  }

  return (
    <PageFrame
      className="bg-surface text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      {directorySeo}
      <h1 className="sr-only">{seoTitle}</h1>
      <div className="bg-surface shrink-0">
        <TopBar
          className="bg-surface"
          onBack={handleBack}
          placement="inline"
          title="مشاورین"
        />

        <div className="px-4 pt-2">
          <label className="border-outline bg-surface text-on-surface-variant-low relative flex items-center rounded-xl border">
            <input
              className="text-on-surface placeholder:text-on-surface-variant-low h-full w-full rounded-[inherit] border-0 bg-transparent px-4 py-3 text-right text-base leading-6 font-normal outline-none"
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              type="search"
              value={search}
            />
            <Typography
              as="span"
              variant="body"
              size="medium"
              weight="regular"
              className="text-on-surface-variant-low absolute top-1/2 left-5 -translate-y-1/2"
            >
              <SearchIcon />
            </Typography>
          </label>
        </div>

        <DirectoryFilterBar
          mode={mode}
          neighborhoodChipLabel={neighborhoodChipLabel}
          onClearNeighborhood={clearNeighborhood}
          onOpenModeSheet={() => setIsModeSheetOpen(true)}
          onOpenNeighborhoodSelect={openNeighborhoodPage}
          onOpenSortSheet={() => setIsSortSheetOpen(true)}
          selectedNeighborhood={selectedNeighborhood}
          selectedSortOption={selectedSortOption}
        />
      </div>

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-4 [-webkit-overflow-scrolling:touch]">
        <DirectoryList
          error={activeQuery.error}
          hasNextPage={Boolean(activeQuery.hasNextPage)}
          isError={activeQuery.isError}
          isFetchingNextPage={activeQuery.isFetchingNextPage}
          isLoading={activeQuery.isLoading}
          items={items}
          loadMoreSentinelRef={loadMoreSentinelRef}
          loadMoreTriggerIndex={loadMoreTriggerIndex}
          mode={mode}
          onItemClick={mode === "agency" ? navigateToAgency : navigateToAgent}
          onRetry={() => void activeQuery.refetch()}
        />
      </main>

      {mode === "agency" ? (
        <DirectoryMapButton
          onClick={() => {
            setSelectedMapAgencyId(null);
            setIsMapOpen(true);
          }}
        />
      ) : null}

      <DirectoryModeSheet
        isOpen={isModeSheetOpen}
        mode={mode}
        onClose={() => setIsModeSheetOpen(false)}
        onSelectMode={handleModeChange}
      />

      <DirectorySortSheet
        isOpen={isSortSheetOpen}
        onClose={() => setIsSortSheetOpen(false)}
        onSelectSort={(sort) => {
          setSelectedSort(sort);
          setIsSortSheetOpen(false);
        }}
        selectedSort={selectedSort}
      />
    </PageFrame>
  );
}
