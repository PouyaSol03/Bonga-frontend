import { useNavigate } from "react-router";
import {
  reportAdvertisementEngagement,
  type AdvertisementItem,
} from "../../api/advertisement.service";
import { useCreateAdvertiseChatMutation } from "../../../chat/api/chat.hooks";
import { getApiErrorMessage, isUnauthorizedApiError } from "../../../../shared/api/api";
import { isPublishedAdvertisement } from "./advertisementStatus";
import { getChatThreadId } from "./chatThreadId";
import type { useViewAdNavigation } from "./useViewAdNavigation";
import type { ShowViewAdToast } from "./useViewAdToast";

type Props = Pick<
  ReturnType<typeof useViewAdNavigation>,
  "adId" | "requireAuthorization" | "navigateToLoginRequiredPage"
> & {
  ad?: AdvertisementItem;
  isPreview?: boolean;
  showToast: ShowViewAdToast;
};

export function useViewAdChat({
  ad,
  adId,
  isPreview,
  requireAuthorization,
  navigateToLoginRequiredPage,
  showToast,
}: Props) {
  const navigate = useNavigate();
  const createAdvertiseChat = useCreateAdvertiseChatMutation();
  const open = (actionLabel: string) => {
    if (!requireAuthorization(actionLabel)) return;
    if (createAdvertiseChat.isPending) return;

    if (!isPreview && isPublishedAdvertisement(ad)) {
      const targetAdId = ad?.id ? String(ad.id).trim() : adId ? String(adId).trim() : "";
      if (targetAdId && /^[1-9]\d*$/.test(targetAdId)) {
        void reportAdvertisementEngagement(targetAdId, "chat");
      }
    }

    createAdvertiseChat.mutate(String(adId), {
      onError: (error) => {
        if (isUnauthorizedApiError(error)) {
          navigateToLoginRequiredPage(actionLabel);
          return;
        }

        showToast(
          getApiErrorMessage(error, "شروع گفتگو با خطا مواجه شد. دوباره تلاش کنید."),
          "خطا",
          "error",
        );
      },
      onSuccess: (thread) => {
        const threadId = getChatThreadId(thread);

        if (!threadId) {
          showToast("شناسه گفتگو از سرور دریافت نشد.", "خطا", "error");
          return;
        }

        navigate(`/chat/${encodeURIComponent(threadId)}`, {
          state: {
            thread,
            threadId,
          },
        });
      },
    });
  };

  return { open, isPending: createAdvertiseChat.isPending };
}
