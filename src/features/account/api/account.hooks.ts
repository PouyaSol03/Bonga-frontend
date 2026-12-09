import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router";

import { useProfileStore } from "../stores/useProfileStore";
import { queryClient } from "../../../shared/api/query-client";
import { queryKeys } from "../../../shared/api/query-keys";
import { getApiErrorCode } from "../../../shared/api/api";
import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import {
  authorizeMe,
  transferSimOwnership,
  chargeWallet,
  createMyAgency,
  createMyAgent,
  deleteAdvertiseBadge,
  deleteAdvertiseNote,
  deleteMyBusiness,
  getAccountCreditHistory,
  getAdvertiseBadges,
  getConsultantProfile,
  getMyAds,
  getMyAgencyProfile,
  getMyNotes,
  getMyProfile,
  getWallet,
  getWalletPayments,
  saveAdvertiseNote,
  toggleAdvertiseBadge,
  updateAdvertiseNote,
  updateConsultantProfile,
  updateMyAgencyProfile,
  updateMyProfile,
  verifyPaymentCallback,
  type AccountCreditHistoryPage,
  type AdvertiseBadgesPage,
  type MyAdsPage,
  type MyAdsType,
} from "./account.service";

function redirectToRequiredAdvertiseProfile(
  error: unknown,
  navigate: (to: string, options?: { replace?: boolean }) => void,
) {
  const errorCode = getApiErrorCode(error);
  const target =
    errorCode === "agency_profile_incomplete"
      ? "/account/dashboard/agency"
      : errorCode === "agent_profile_incomplete"
        ? "/account/dashboard/agent"
        : null;

  if (target) navigate(target, { replace: true });
}

export function useMyProfileQuery({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryFn: async () => {
      const data = await getMyProfile();
      useProfileStore.getState().setProfile(data);
      return data;
    },
    queryKey: queryKeys.account.profile(),
  });
}

export function useUpdateMyProfileMutation() {
  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.profile(),
      });
      void useProfileStore.getState().fetchProfile(true);
    },
  });
}

export function useMyAgencyProfileQuery({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryFn: getMyAgencyProfile,
    queryKey: queryKeys.account.agencyProfile(),
  });
}

export function useUpdateMyAgencyProfileMutation() {
  return useMutation({
    mutationFn: updateMyAgencyProfile,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.agencyProfile(),
      });
    },
  });
}

export function useConsultantProfileQuery({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryFn: getConsultantProfile,
    queryKey: queryKeys.account.consultantProfile(),
  });
}

export function useUpdateConsultantProfileMutation() {
  return useMutation({
    mutationFn: updateConsultantProfile,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.consultantProfile(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.profile(),
      });
    },
  });
}

export function useAuthorizeMeMutation() {
  return useMutation({
    mutationFn: authorizeMe,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.profile(),
      });
      void useProfileStore.getState().fetchProfile(true);
    },
  });
}

export function useTransferSimOwnershipMutation() {
  return useMutation({
    mutationFn: transferSimOwnership,
    onSuccess: () => {
      void queryClient.clear();
    },
  });
}

export function useCreateMyAgencyMutation() {
  return useMutation({
    mutationFn: createMyAgency,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.profile(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.agencyProfile(),
      });
    },
  });
}

export function useCreateMyAgentMutation() {
  return useMutation({
    mutationFn: createMyAgent,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.profile(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.all,
      });
    },
  });
}

export function useWalletQuery() {
  return useQuery({
    queryFn: getWallet,
    queryKey: queryKeys.account.wallet(),
  });
}

export function useWalletPaymentsQuery(page = 1) {
  return useQuery({
    queryFn: () => getWalletPayments(page),
    queryKey: queryKeys.account.walletPayments(page),
  });
}

export function useAccountCreditHistoryInfiniteQuery({
  perPage = 20,
}: {
  perPage?: number;
} = {}) {
  return useInfiniteQuery<
    AccountCreditHistoryPage,
    Error,
    { pages: AccountCreditHistoryPage[]; pageParams: number[] },
    ReturnType<typeof queryKeys.account.creditHistory>,
    number
  >({
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getAccountCreditHistory({ page: pageParam, perPage }),
    queryKey: queryKeys.account.creditHistory(perPage),
  });
}

export function useChargeWalletMutation() {
  return useMutation({
    mutationFn: chargeWallet,
  });
}

export function useVerifyPaymentCallbackMutation() {
  return useMutation({
    mutationFn: verifyPaymentCallback,
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.packages.agentEntitlements(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.packages.agentEntitlementLedgerRoot(),
      });
    },
  });
}

export function useMyAdsInfiniteQuery({
  enabled = true,
  isMine,
  leadVisit,
  neighborhoods,
  perPage = 20,
  propertyType,
  propertyTypes,
  publisher,
  query: queryArg,
  search: searchArg,
  transaction,
  type,
}: {
  enabled?: boolean;
  isMine?: boolean;
  leadVisit?: boolean;
  neighborhoods?: Array<{ id?: string | number; name?: string } | string | number> | string;
  perPage?: number;
  propertyType?: string;
  propertyTypes?: string[] | string;
  publisher?: string;
  query?: string;
  search?: string;
  transaction?: string;
  type?: MyAdsType;
} = {}) {
  const userType = useActiveAuthRole();
  const navigate = useNavigate();
  const search = searchArg ?? queryArg;

  const query = useInfiniteQuery<
    MyAdsPage,
    Error,
    { pages: MyAdsPage[]; pageParams: number[] },
    ReturnType<typeof queryKeys.account.myAds>,
    number
  >({
    enabled,
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getMyAds({
        isMine,
        leadVisit,
        neighborhoods,
        page: pageParam,
        perPage,
        propertyType,
        propertyTypes,
        publisher,
        search,
        transaction,
        type,
      }),
    queryKey: queryKeys.account.myAds({
      isMine,
      leadVisit,
      neighborhoods,
      perPage,
      propertyType,
      propertyTypes,
      publisher,
      search,
      transaction,
      type: type ?? "all",
      userType,
    }),
  });

  useEffect(() => {
    if (query.error) redirectToRequiredAdvertiseProfile(query.error, navigate);
  }, [query.error, navigate]);

  return query;
}
export function useAdvertiseBadgesQuery({ perPage = 10 }: { perPage?: number } = {}) {
  return useInfiniteQuery<
    AdvertiseBadgesPage,
    Error,
    { pages: AdvertiseBadgesPage[]; pageParams: number[] },
    ReturnType<typeof queryKeys.account.bookmarks>,
    number
  >({
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getAdvertiseBadges({
        page: pageParam,
        perPage,
      }),
    queryKey: queryKeys.account.bookmarks({ perPage }),
  });
}

export function useToggleAdvertiseBadgeMutation() {
  return useMutation({
    mutationFn: toggleAdvertiseBadge,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.bookmarksRoot(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.badges(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
    },
  });
}

export function useDeleteAdvertiseBadgeMutation() {
  return useMutation({
    mutationFn: deleteAdvertiseBadge,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.bookmarksRoot(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.badges(),
      });
    },
  });
}

export function useMyNotesQuery() {
  return useQuery({
    queryFn: getMyNotes,
    queryKey: queryKeys.account.notes(),
  });
}

export function useSaveAdvertiseNoteMutation() {
  return useMutation({
    mutationFn: saveAdvertiseNote,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.notes(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
    },
  });
}

export function useUpdateAdvertiseNoteMutation() {
  return useMutation({
    mutationFn: updateAdvertiseNote,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.notes(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
    },
  });
}

export function useDeleteAdvertiseNoteMutation() {
  return useMutation({
    mutationFn: deleteAdvertiseNote,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.notes(),
      });
    },
  });
}

export function useDeleteMyBusinessMutation() {
  return useMutation({
    mutationFn: deleteMyBusiness,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.agencies.all,
      });
    },
  });
}