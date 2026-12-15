import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  formatFaTimeLabel,
  formatJalaliDateLabel,
} from "../../../../shared/lib/jalaliDateFormat";
import { useActiveAuthRole } from "../../../../shared/auth/use-active-auth-role";
import {
  createV2AdvertisementLeadNote,
  getV2AdvertisementLeadActivities,
  getV2AdvertisementLeadCancelReasons,
  getV2AdvertisementLeadDetail,
  getV2AdvertisementLeads,
  updateV2AdvertisementLeadStage,
  type AdvertisementV2Activity,
  type AdvertisementV2Lead,
  type AdvertisementV2LeadCancelReason,
  type AdvertisementV2LeadNote,
  type AdvertisementV2LeadStagePayload,
} from "../../api/v2";
type ViewAdLeadDetail = AdvertisementV2Lead;
interface NormalizedAdLeadItem {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  status: string;
  date: string;
  time: string;
  chatCount: number;
  callCount: number;
}

async function getAdLeadsList(
  adId?: string | number,
): Promise<NormalizedAdLeadItem[] | null> {
  if (!adId) return null;
  const res = await getV2AdvertisementLeads(adId);
  const resUnknown = res as unknown;
  const leads = Array.isArray(resUnknown)
    ? resUnknown
    : (resUnknown as { data?: unknown[] })?.data
      ? (resUnknown as { data: unknown[] }).data
      : ((resUnknown as { leads?: unknown[] })?.leads ?? []);

  return leads.map((lead: unknown) => {
    const item = (lead && typeof lead === "object" ? lead : {}) as AdvertisementV2Lead;
    const rawTimestamp = item.scheduled_at || item.created_at;
    const rawDate = rawTimestamp || item.date || item.appointment?.date_jalali;
    let formattedDate = "";
    if (rawDate) {
      try {
        formattedDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(rawDate));
      } catch {
        formattedDate = String(rawDate);
      }
    }

    let formattedTime = "";
    if (rawTimestamp) {
      try {
        formattedTime = new Intl.DateTimeFormat("fa-IR", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date(rawTimestamp));
      } catch {
        formattedTime = "";
      }
    }

    const rawStatusKey =
      item.status_key ??
      item.stage?.key ??
      (typeof item.status === "string" ? item.status : item.status?.new ? "new" : "new");
    const rawStatusTitle =
      item.stage?.title ??
      item.stage?.label ??
      (typeof item.status === "string" ? item.status : "جدید");

    const normalizedStatus = (() => {
      switch (rawStatusKey) {
        case "new":
          return "جدید";
        case "followup":
          return "پیگیری";
        case "visit":
          return "قرار بازدید";
        case "visited":
          return "بازدید انجام شد";
        case "cancel":
          return "لغو شده";
        case "closed":
          return "معامله شد";
        default:
          if (rawStatusTitle === "لغو شده") return "انصراف";
          if (rawStatusTitle === "بازدید") return "قرار بازدید";
          return rawStatusTitle;
      }
    })();

    return {
      id: String(item.id),
      name: item.client?.name ?? item.name ?? "کاربر",
      phone: item.client?.phone ?? item.phone ?? "",
      avatarUrl: item.client?.avatar_url ?? item.avatar_url ?? undefined,
      status: normalizedStatus,
      date: formattedDate,
      time: formattedTime || item.time || item.appointment?.time || "",
      chatCount: item.engagement_counts?.chat ?? item.stats?.messages_count ?? Number(item.chat_count ?? 0),
      callCount: item.engagement_counts?.call ?? item.stats?.calls_count ?? Number(item.call_count ?? 0),
    };
  });
}

export function useAdLeadsQuery(adId?: string | number) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    queryKey: ["ad-leads", adId ? String(adId) : "", activeRole],
    queryFn: () => getAdLeadsList(adId),
    enabled: Boolean(adId),
    staleTime: 30_000,
  });
}

async function getSingleLeadDetails(
  adId?: string | number,
  leadId?: string | number,
): Promise<ViewAdLeadDetail | null> {
  if (!adId || !leadId) return null;
  return getV2AdvertisementLeadDetail(adId, leadId);
}

export interface LeadActivityOrNote {
  id: string;
  title: string;
  description?: string | null;
  occurred_at: string;
}

function formatActivityStageLabel(status?: string): string {
  switch (status) {
    case "new":
      return "جدید";
    case "followup":
      return "پیگیری";
    case "visit":
      return "قرار بازدید";
    case "visited":
      return "بازدید انجام شد";
    case "cancel":
      return "انصراف";
    case "closed":
      return "معامله شد";
    default:
      return status || "";
  }
}

function formatActivityFromMetadata(act: AdvertisementV2Activity): {
  title: string;
  description?: string | null;
} {
  const meta = act.metadata ?? undefined;
  const scheduleIso = meta?.scheduled_at || act.occurred_at;
  const dateLabel = formatJalaliDateLabel(scheduleIso);
  const timeLabel = formatFaTimeLabel(scheduleIso);

  switch (act.event_type) {
    case "visit_scheduled":
      return {
        title: `قرار بازدید در ${dateLabel} و در ساعت ${timeLabel} تنظیم شد`,
      };
    case "visit_done": {
      const doneDate = formatJalaliDateLabel(act.occurred_at);
      const doneTime = formatFaTimeLabel(act.occurred_at);
      return {
        title: `قرار بازدید در ${doneDate} و در ساعت ${doneTime} انجام شد`,
      };
    }
    case "followup":
      return {
        title: `پیگیری در ${dateLabel} و در ساعت ${timeLabel} تنظیم شد`,
      };
    case "stage_changed": {
      if (meta?.to_status === "cancel") {
        const reason = meta?.cancel_reason_title
          ? ` (علت: ${meta.cancel_reason_title})`
          : "";
        return {
          title: `برای این سرنخ انصراف ثبت شد${reason}`,
        };
      }
      if (meta?.from_status === "cancel") {
        return {
          title: `از حالت انصراف به ${formatActivityStageLabel(meta?.to_status)} تغییر کرد`,
        };
      }
      return {
        title: `وضعیت سرنخ به ${formatActivityStageLabel(meta?.to_status)} تغییر کرد`,
      };
    }
    default:
      return {
        title: act.title || act.event_type || "فعالیت",
        description: act.description,
      };
  }
}

async function getLeadActivities(
  adId?: string | number,
  leadId?: string | number,
): Promise<LeadActivityOrNote[]> {
  if (!adId || !leadId) return [];
  const res = await getV2AdvertisementLeadActivities(adId, leadId);
  if (Array.isArray(res)) {
    return res.map((act) => {
      const formatted = formatActivityFromMetadata(act);
      return {
        id: String(act.id),
        title: formatted.title,
        description: formatted.description,
        occurred_at: act.occurred_at,
      };
    });
  }

  const rawActivities: AdvertisementV2Activity[] =
    (res?.activities && res.activities.length > 0 ? res.activities : res?.data) ?? [];
  const rawNotes: AdvertisementV2LeadNote[] = res?.notes ?? [];

  const mappedActivities: LeadActivityOrNote[] = rawActivities.map((act) => {
    const formatted = formatActivityFromMetadata(act);
    return {
      id: `act-${act.id}`,
      title: formatted.title,
      description: formatted.description,
      occurred_at: act.occurred_at,
    };
  });

  const mappedNotes: LeadActivityOrNote[] = rawNotes.map((n) => ({
    id: `note-${n.id}`,
    title: "یادداشت",
    description: n.body || n.content || "",
    occurred_at: n.created_at,
  }));

  return [...mappedActivities, ...mappedNotes].sort(
    (a, b) => Date.parse(b.occurred_at || "") - Date.parse(a.occurred_at || ""),
  );
}

export function useLeadCancelReasonsQuery(adId?: string | number) {
  const activeRole = useActiveAuthRole();
  return useQuery<AdvertisementV2LeadCancelReason[]>({
    queryKey: ["lead-cancel-reasons", adId ? String(adId) : "", activeRole],
    queryFn: async () => {
      if (!adId) return [];
      const res = await getV2AdvertisementLeadCancelReasons(adId);
      return Array.isArray(res) ? res : (res?.data ?? []);
    },
    enabled: Boolean(adId),
    staleTime: 5 * 60_000,
  });
}

export function useSingleLeadDetailsQuery(adId?: string | number, leadId?: string | number) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    queryKey: [
      "single-lead-details",
      adId ? String(adId) : "",
      leadId ? String(leadId) : "",
      activeRole,
    ],
    queryFn: () => getSingleLeadDetails(adId, leadId),
    enabled: Boolean(adId && leadId),
    staleTime: 30_000,
  });
}

export function useLeadActivitiesQuery(adId?: string | number, leadId?: string | number) {
  const activeRole = useActiveAuthRole();
  return useQuery({
    queryKey: [
      "lead-activities",
      adId ? String(adId) : "",
      leadId ? String(leadId) : "",
      activeRole,
    ],
    queryFn: () => getLeadActivities(adId, leadId),
    enabled: Boolean(adId && leadId),
    staleTime: 30_000,
  });
}

export function useUpdateLeadStageMutation(adId?: string | number, leadId?: string | number) {
  const qc = useQueryClient();
  const activeRole = useActiveAuthRole();
  return useMutation({
    mutationFn: (payload: AdvertisementV2LeadStagePayload) => {
      if (!adId || !leadId) throw new Error("Missing ad or lead id");
      return updateV2AdvertisementLeadStage(adId, leadId, payload);
    },
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["single-lead-details", String(adId), String(leadId), activeRole],
      });
      void qc.invalidateQueries({
        queryKey: ["lead-activities", String(adId), String(leadId), activeRole],
      });
      void qc.invalidateQueries({ queryKey: ["ad-leads", String(adId), activeRole] });
    },
  });
}

export function useCreateLeadNoteMutation(adId?: string | number, leadId?: string | number) {
  const qc = useQueryClient();
  const activeRole = useActiveAuthRole();
  return useMutation({
    mutationFn: (note: string) => {
      if (!adId || !leadId) throw new Error("Missing ad or lead id");
      return createV2AdvertisementLeadNote(adId, leadId, { note });
    },
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ["lead-activities", String(adId), String(leadId), activeRole],
      });
    },
  });
}