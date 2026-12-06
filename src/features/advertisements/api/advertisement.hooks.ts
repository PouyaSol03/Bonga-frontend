import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  type InfiniteData,
} from "@tanstack/react-query";

import { queryClient } from "../../../shared/api/query-client";
import { queryKeys } from "../../../shared/api/query-keys";
import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import {
  createAdvertisement,
  deleteAdvertisement,
  saveAdvertiseDraft,
  updateAdvertisement,
  getAdvertisementCheckout,
  getAgencyAdvertisementCheckout,
  getConsultantAdvertisementCheckout,
  getAgencyAdvertisementPreview,
  getAdvertisementDailyViews,
  getAdvertisementPayments,
  getAdvertisementDetail,
  getAdvertisementList,
  getAdvertisementMap,
  getTopViewedAdvertisements,
  getAdvertiseFormDefinition,
  getMyAdvertisementDetail,
  getAdvertisementPreview,
  getAdvertiseReportReasons,
  submitAdvertisementCheckout,
  submitAgencyAdvertisementCheckout,
  submitConsultantAdvertisementCheckout,
  submitAdvertiseFeedback,
  submitAdvertiseReport,
  removeAgencyAdvertisement,
  type AgencyRemoveAdPayload,
  type AdvertisementItem,
  type AdvertisementListParams,
  type AdvertisementPage,
  type AdvertisementMapParams,
  type SubmitAdvertisementCheckoutPayload,
  type SubmitAgencyAdvertisementCheckoutPayload,
  type SubmitAdvertisementCheckoutResult,
} from "./advertisement.service";
export function useTopViewedAdvertisementsQuery() {
  return useQuery({
    queryFn: getTopViewedAdvertisements,
    queryKey: queryKeys.advertisements.topViewed(),
  });
}

export function useAdvertisementListQuery(
  params: AdvertisementListParams | null,
  options?: { staleTime?: number },
) {
  return useQuery({
    enabled: Boolean(params),
    queryFn: () => getAdvertisementList(params as AdvertisementListParams),
    queryKey: queryKeys.advertisements.list({
      cityId: params?.cityId,
      filters: params?.filters,
      perPage: params?.perPage ?? 20,
    }),
    staleTime: options?.staleTime ?? 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}

export function useAdvertisementInfiniteListQuery(
  params: AdvertisementListParams | null,
  options?: { enabled?: boolean },
) {
  const perPage = params?.perPage ?? 20;

  return useInfiniteQuery<
    AdvertisementPage,
    Error,
    InfiniteData<AdvertisementPage, number>,
    ReturnType<typeof queryKeys.advertisements.infiniteList>,
    number
  >({
    enabled: (options?.enabled ?? true) && Boolean(params),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getAdvertisementList({
        ...(params as AdvertisementListParams),
        page: pageParam,
        perPage,
      }),
    queryKey: queryKeys.advertisements.infiniteList({
      cityId: params?.cityId,
      filters: params?.filters,
      perPage,
    }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
}

export function useAdvertiseFormDefinitionQuery(formCode: string | null) {
  return useQuery({
    enabled: Boolean(formCode),
    queryFn: () => getAdvertiseFormDefinition(formCode ?? ""),
    queryKey: [...queryKeys.advertisements.all, "form", formCode ?? ""],
  });
}

export function useMyAdvertisementDetailQuery(id: string | null) {
  const userType = useActiveAuthRole();
  return useQuery<AdvertisementItem, Error>({
    enabled: Boolean(id),
    queryFn: () => getMyAdvertisementDetail(id ?? ""),
    queryKey: [...queryKeys.advertisements.all, "my-detail", userType, id ?? ""],
  });
}

export function useAdvertisementDetailQuery(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAdvertisementDetail(id ?? ""),
    queryKey: queryKeys.advertisements.detail(id ?? ""),
  });
}

export function useAdvertisementDailyViewsQuery(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAdvertisementDailyViews(id ?? ""),
    queryKey: queryKeys.advertisements.dailyViews(id ?? ""),
  });
}

export function useAdvertisementPaymentsQuery(id: string | null) {
  const userType = useActiveAuthRole();
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAdvertisementPayments(id ?? ""),
    queryKey: [...queryKeys.advertisements.payments(id ?? ""), userType],
  });
}

export function useAdvertisementPreviewQuery(id: string | null) {
  const userType = useActiveAuthRole();
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAdvertisementPreview(id ?? ""),
    queryKey: [...queryKeys.advertisements.preview(id ?? ""), userType],
  });
}

export function useAgencyAdvertisementPreviewQuery(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAgencyAdvertisementPreview(id ?? ""),
    queryKey: queryKeys.advertisements.agencyPreview(id ?? ""),
  });
}

export function useCreateAdvertisementMutation() {
  return useMutation({
    mutationFn: createAdvertisement,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}
export function useSaveAdvertiseDraftMutation() {
  return useMutation({
    mutationFn: saveAdvertiseDraft,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useDeleteAdvertisementMutation() {
  return useMutation({
    mutationFn: deleteAdvertisement,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useUpdateAdvertisementMutation() {
  return useMutation({
    mutationFn: updateAdvertisement,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.advertisements.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useAdvertisementCheckoutQuery(advertiseId: string | null, enabled = true) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    enabled: Boolean(advertiseId) && enabled,
    queryFn: () => getAdvertisementCheckout(advertiseId ?? ""),
    queryKey: [...queryKeys.advertisements.checkout(advertiseId ?? ""), activeRole],
    // Cache disabled globally in src/api/query-client.ts.
    // staleTime: 0,
  });
}

export function useSubmitAdvertisementCheckoutMutation() {
  const activeRole = useActiveAuthRole();
  return useMutation({
    mutationFn: submitAdvertisementCheckout,
    onSuccess: (
      _result: SubmitAdvertisementCheckoutResult,
      variables: SubmitAdvertisementCheckoutPayload,
    ) => {
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.advertisements.checkout(variables.advertiseId), activeRole],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useAgencyAdvertisementCheckoutQuery(advertiseId: string | null, enabled = true) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    enabled: Boolean(advertiseId) && enabled,
    queryFn: () => getAgencyAdvertisementCheckout(advertiseId ?? ""),
    queryKey: [...queryKeys.advertisements.agencyCheckout(advertiseId ?? ""), activeRole],
  });
}

export function useConsultantAdvertisementCheckoutQuery(
  advertiseId: string | null,
  enabled = true,
) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    enabled: Boolean(advertiseId) && enabled,
    queryFn: () => getConsultantAdvertisementCheckout(advertiseId ?? ""),
    queryKey: [...queryKeys.advertisements.consultantCheckout(advertiseId ?? ""), activeRole],
  });
}

export function useSubmitConsultantAdvertisementCheckoutMutation() {
  const activeRole = useActiveAuthRole();
  return useMutation({
    mutationFn: submitConsultantAdvertisementCheckout,
    onSuccess: (
      _result: SubmitAdvertisementCheckoutResult,
      variables: SubmitAdvertisementCheckoutPayload,
    ) => {
      void queryClient.invalidateQueries({
        queryKey: [
          ...queryKeys.advertisements.consultantCheckout(variables.advertiseId),
          activeRole,
        ],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useSubmitAgencyAdvertisementCheckoutMutation() {
  const activeRole = useActiveAuthRole();
  return useMutation({
    mutationFn: submitAgencyAdvertisementCheckout,
    onSuccess: (
      _result: SubmitAdvertisementCheckoutResult,
      variables: SubmitAgencyAdvertisementCheckoutPayload,
    ) => {
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.advertisements.agencyCheckout(variables.advertiseId), activeRole],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}

export function useAdvertisementMapQuery(params: AdvertisementMapParams | null) {
  return useQuery({
    enabled: Boolean(params),
    placeholderData: keepPreviousData,
    gcTime: 1000 * 60 * 10,
    queryFn: () => getAdvertisementMap(params as AdvertisementMapParams),
    queryKey: queryKeys.advertisements.map(params ?? {}),
    refetchOnMount: "always",
    refetchOnReconnect: "always",
    staleTime: 1000 * 60 * 2,
  });
}

export function useSubmitAdvertiseFeedbackMutation() {
  return useMutation({
    mutationFn: submitAdvertiseFeedback,
  });
}

export function useAdvertiseReportReasonsQuery(enabled: boolean) {
  return useQuery({
    enabled,
    queryFn: getAdvertiseReportReasons,
    queryKey: queryKeys.advertisements.reportReasons(),
    // Cache disabled globally in src/api/query-client.ts.
    // staleTime: 5 * 60_000,
  });
}

export function useSubmitAdvertiseReportMutation() {
  return useMutation({
    mutationFn: submitAdvertiseReport,
  });
}

export function useRemoveAgencyAdvertisementMutation() {
  return useMutation({
    mutationFn: ({
      advertiseId,
      payload,
    }: {
      advertiseId: string | number;
      payload?: AgencyRemoveAdPayload;
    }) => removeAgencyAdvertisement(advertiseId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.myAdsRoot(),
      });
    },
  });
}