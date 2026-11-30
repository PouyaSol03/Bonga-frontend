import { getActiveAuthRole, getStoredAuthSession } from "../../../../shared/auth/auth-storage";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
  REAL_ESTATE_MANAGER,
} from "../../../../shared/constants/roles.constants";
import {
  useAgencyAdvertisementPreviewQuery,
  useAdvertisementDetailQuery,
  useAdvertisementPreviewQuery,
} from "../../api/advertisement.hooks";
import { shouldUseAgencyAllocationPreview } from "../viewAdPreviewContext";

export function useViewAdQuery(adId: string | null, isPreview: boolean) {
  const activeRole = getActiveAuthRole(getStoredAuthSession());
  const isAgencyManager = activeRole === REAL_ESTATE_MANAGER;
  const initialAgencyPreview = isPreview && (isAgencyManager || shouldUseAgencyAllocationPreview());
  const detailQuery = useAdvertisementDetailQuery(isPreview ? null : adId);
  const agencyPreviewQuery = useAgencyAdvertisementPreviewQuery(initialAgencyPreview ? adId : null);
  const previewQuery = useAdvertisementPreviewQuery(
    isPreview && (!initialAgencyPreview || agencyPreviewQuery.isError) ? adId : null,
  );
  const activePreviewQuery =
    initialAgencyPreview && !agencyPreviewQuery.isError ? agencyPreviewQuery : previewQuery;
  const {
    data: ad,
    error,
    isError,
    isLoading,
    refetch,
  } = isPreview ? activePreviewQuery : detailQuery;
  const useAgencyAllocationPreview =
    isPreview && (ad ? shouldUseAgencyAllocationPreview(ad) : shouldUseAgencyAllocationPreview());
  const isConsultantOrManager =
    activeRole === REAL_ESTATE_MANAGER ||
    activeRole === REAL_ESTATE_CONSULTANT ||
    activeRole === INDEPENDENT_CONSULTANT;
  const isPersonalPreview = isPreview && !useAgencyAllocationPreview && !isConsultantOrManager;
  const showAgencyOwnerContact = isPreview && !useAgencyAllocationPreview && isConsultantOrManager;
  return {
    ad,
    error,
    isError,
    isLoading,
    refetch,
    useAgencyAllocationPreview,
    isPersonalPreview,
    showAgencyOwnerContact,
  };
}
