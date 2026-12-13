import { readText } from "../../../shared/lib/textUtils";
import type { AdCardData } from "../../advertisements/components/AdCard";
import "../../advertisements/components/AdCard.css";
import { createOrGetAdvertiseChat, createOrGetAgencyChat } from "../../chat/api/chat.service";
import { getChatThreadId } from "../../advertisements/view/page/chatThreadId";
import type { AgencyPreviewContactInfo } from "../../dashboard/agency-preview/types";
import { getMyAdStatusInfo } from "../myAdsStatus";

function toFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function getPersonalAdContacts(
  sourceAd: Record<string, unknown> | undefined,
  agencyDetailQuery: { data?: unknown },
  isAssigned: boolean,
  statusInfo: ReturnType<typeof getMyAdStatusInfo>,
  agencyId: string,
  adId: string | undefined,
  card: AdCardData,
  navigate?: (to: string) => void,
) {
  const agencyData = agencyDetailQuery.data as Record<string, unknown> | undefined;
  const agencyObj =
    agencyData?.agency && typeof agencyData.agency === "object"
      ? (agencyData.agency as Record<string, unknown>)
      : undefined;
  const queryPhone =
    [
      agencyData?.phone1,
      agencyData?.phone,
      agencyData?.agency_phone,
      agencyData?.mobile,
      agencyObj?.phone1,
      agencyObj?.phone,
      agencyObj?.agency_phone,
      agencyObj?.mobile,
      agencyObj?.phone2,
      agencyObj?.phone3,
    ]
      .map((value) => readText(value))
      .find((value) => value.trim() !== "") ?? "";

  const agencyPhone = readText(
    sourceAd?.assigned_agency_phone ??
      sourceAd?.agency_phone ??
      (sourceAd?.agency && typeof sourceAd.agency === "object"
        ? (sourceAd.agency as Record<string, unknown>).phone
        : undefined) ??
      (sourceAd?.assigned_consultant && typeof sourceAd.assigned_consultant === "object"
        ? (sourceAd.assigned_consultant as Record<string, unknown>).phone
        : undefined) ??
      sourceAd?.consultant_phone ??
      queryPhone ??
      sourceAd?.phone,
  );

  const consultantUserId = readText(
    sourceAd?.assigned_consultant_user_id ??
      sourceAd?.assigned_consultant_id ??
      sourceAd?.consultant_user_id ??
      (sourceAd?.assigned_consultant && typeof sourceAd.assigned_consultant === "object"
        ? (sourceAd.assigned_consultant as Record<string, unknown>).user_id
        : undefined),
  );

  const showAgencyBottomBar = Boolean(
    (isAssigned ||
      statusInfo.key === "wait_for_agency" ||
      (isAssigned && statusInfo.key === "pending") ||
      statusInfo.key === "wait_for_stop") &&
    statusInfo.key !== "rejected_by_agency",
  );

  const handleCallAgency = () => {
    if (agencyPhone) {
      window.location.href = `tel:${agencyPhone}`;
    } else {
      alert("شماره تماس آژانس در دسترس نیست.");
    }
  };

  const handleSendMessage = async () => {
    const currentId = adId ?? (card ? String(card.id) : undefined);
    try {
      const thread = agencyId
        ? await createOrGetAgencyChat(agencyId)
        : currentId
          ? await createOrGetAdvertiseChat(currentId)
          : null;
      const threadId = thread ? getChatThreadId(thread) : "";
      if (threadId) {
        const target = `/chat/${encodeURIComponent(threadId)}`;
        if (navigate) {
          navigate(target);
        } else {
          window.location.href = target;
        }
        return;
      }
    } catch {
      // Fallback to chat list if thread creation fails
    }

    const chatQuery = new URLSearchParams();
    if (consultantUserId) {
      chatQuery.set("userId", consultantUserId);
    } else if (agencyId) {
      chatQuery.set("agencyId", agencyId);
    }
    if (currentId) {
      chatQuery.set("adId", currentId);
    }
    const target = `/chat?${chatQuery.toString()}`;
    if (navigate) {
      navigate(target);
    } else {
      window.location.href = target;
    }
  };

  const agencyContactInfo: AgencyPreviewContactInfo = {
    phone: agencyPhone,
    secondPhone: readText(agencyObj?.phone2) || readText(agencyData?.phone2),
    landline:
      readText(agencyObj?.phone3) ||
      readText(agencyData?.phone3) ||
      readText(agencyObj?.landline) ||
      readText(agencyData?.landline),
    whatsapp: readText(agencyObj?.whatsapp) || readText(agencyData?.whatsapp),
    telegram: readText(agencyObj?.telegram) || readText(agencyData?.telegram),
    instagram: readText(agencyObj?.instagram) || readText(agencyData?.instagram),
    lat: toFiniteNumber(
      agencyObj?.lat ?? agencyData?.lat ?? agencyObj?.latitude ?? agencyData?.latitude,
    ),
    lng: toFiniteNumber(
      agencyObj?.lng ?? agencyData?.lng ?? agencyObj?.longitude ?? agencyData?.longitude,
    ),
  };

  return { showAgencyBottomBar, handleCallAgency, handleSendMessage, agencyContactInfo };
}
