import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import gregorianEn from "react-date-object/locales/gregorian_en";
import {
  formatFaTimeLabel,
  formatJalaliDateLabel,
} from "../../../../shared/lib/jalaliDateFormat";
import { PageFrame } from "../../../../shared/layout/PageFrame";
import { TopBar } from "../../../../shared/components/TopBar";
import { Button } from "../../../../shared/ui/Button";
import LinearCall from "../../../../shared/icons/LinearCall";
import LinearChat from "../../../../shared/icons/LinearChat";
import { type ViewAdLeadItem, MOCK_VIEW_AD_LEADS } from "./ViewAdLeadCard";
import { ViewAdLeadProfileCard } from "./ViewAdLeadProfileCard";
import { ViewAdLeadStatusSection } from "./ViewAdLeadStatusSection";
import { ViewAdLeadNotesSection } from "./ViewAdLeadNotesSection";
import { ViewAdLeadActivitySection, type ActivityLogItem } from "./ViewAdLeadActivitySection";
import {
  useCreateLeadNoteMutation,
  useLeadActivitiesQuery,
  useLeadCancelReasonsQuery,
  useSingleLeadDetailsQuery,
  useUpdateLeadStageMutation,
} from "../api/singleLeadApi";

interface ViewAdLeadDetailsPageProps {
  lead?: ViewAdLeadItem;
  adId?: string;
  backTo?: string;
}

function readLeadIdFromUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return new URLSearchParams(window.location.search).get("leadId") ?? undefined;
}

function readRouteState(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  const state = window.history.state;
  return state && typeof state === "object" ? (state as Record<string, unknown>) : {};
}

function readAdIdFromPathname(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const match = window.location.pathname.match(/\/account\/(?:my-ads|manage-ads)\/([^/]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

export function ViewAdLeadDetailsPage(props?: ViewAdLeadDetailsPageProps) {
  const navigate = useNavigate();
  const routeState = readRouteState() as Record<string, unknown> | null;
  const leadIdQuery = readLeadIdFromUrl();
  const currentAdId = props?.adId ?? (routeState?.adId as string) ?? readAdIdFromPathname();

  const fallbackLead: ViewAdLeadItem | undefined =
    props?.lead ??
    (routeState?.lead as ViewAdLeadItem | undefined) ??
    (leadIdQuery
      ? (MOCK_VIEW_AD_LEADS.find((l) => l.id === leadIdQuery) ?? MOCK_VIEW_AD_LEADS[0])
      : MOCK_VIEW_AD_LEADS[0]);

  const activeLeadId = leadIdQuery ?? fallbackLead?.id ?? "";
  const { data: leadDetails } = useSingleLeadDetailsQuery(currentAdId, activeLeadId);
  const { data: liveActivities } = useLeadActivitiesQuery(currentAdId, activeLeadId);
  const { data: cancelReasons } = useLeadCancelReasonsQuery(currentAdId);
  const updateStageMutation = useUpdateLeadStageMutation(currentAdId, activeLeadId);
  const createNoteMutation = useCreateLeadNoteMutation(currentAdId, activeLeadId);

  const baseLead: ViewAdLeadItem = fallbackLead ?? {
    id: activeLeadId,
    name: "",
    phone: "",
    status: "",
    date: "",
    time: "",
    chatCount: 0,
    callCount: 0,
  };

  const leadRaw = leadDetails as (typeof leadDetails & {
    created_at?: string;
    updated_at?: string;
    last_engagement_at?: string;
    engagement_counts?: { call?: number; chat?: number };
    data?: {
      created_at?: string;
      last_engagement_at?: string;
      engagement_counts?: { call?: number; chat?: number };
    };
  }) | undefined;

  const apiTimestamp =
    leadDetails?.scheduled_at ??
    leadRaw?.last_engagement_at ??
    leadRaw?.data?.last_engagement_at ??
    leadRaw?.created_at ??
    leadRaw?.data?.created_at ??
    leadRaw?.updated_at;

  const resolvedLead: ViewAdLeadItem = {
    ...baseLead,
    ...(leadDetails
      ? {
          id: String(leadDetails.id),
          name: leadDetails.client?.name ?? baseLead.name,
          phone: leadDetails.client?.phone ?? baseLead.phone,
          status:
            leadDetails.status_key ??
            leadDetails.stage?.key ??
            (typeof leadDetails.status === "string" ? leadDetails.status : undefined) ??
            (typeof leadDetails.data?.status === "string" ? leadDetails.data.status : undefined) ??
            (leadDetails.stage?.title ? String(leadDetails.stage.title) : baseLead.status),
          date:
            leadDetails.appointment?.date_jalali ||
            formatJalaliDateLabel(apiTimestamp) ||
            baseLead.date,
          time:
            leadDetails.appointment?.time ||
            formatFaTimeLabel(apiTimestamp) ||
            baseLead.time,
          callCount:
            leadRaw?.engagement_counts?.call ??
            leadRaw?.data?.engagement_counts?.call ??
            baseLead.callCount,
          chatCount:
            leadRaw?.engagement_counts?.chat ??
            leadRaw?.data?.engagement_counts?.chat ??
            baseLead.chatCount,
        }
      : {}),
  };

  const defaultBackPath = currentAdId
    ? `/account/manage-ads/${encodeURIComponent(currentAdId)}/state-ad?tab=lead`
    : "/account/manage-ads";
  const backTo = props?.backTo ?? (routeState?.returnTo as string) ?? defaultBackPath;

  const savedNote =
    leadDetails?.last_note?.content ??
    leadDetails?.last_note?.body ??
    leadDetails?.notes ??
    "";

  const scheduledAt = leadDetails?.scheduled_at ?? leadDetails?.data?.scheduled_at;
  let initialVisitDate: string | undefined;
  let initialVisitTime: string | undefined;
  if (scheduledAt) {
    try {
      const d = new Date(scheduledAt);
      if (Number.isFinite(d.getTime())) {
        const gObj = new DateObject({ date: d, calendar: gregorian, locale: gregorianEn });
        initialVisitDate = gObj
          .convert(persian, gregorianEn)
          .format("YYYY/MM/DD")
          .replace(/[۰-۹]/g, (ch) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch)));
        initialVisitTime = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(d);
      }
    } catch {
      // ignore invalid scheduled_at
    }
  }
  const [note, setNote] = useState(savedNote);

  useEffect(() => {
    setNote(savedNote);
  }, [savedNote]);

  const formatActivityTime = (occurredAt: string): string => {
    const parsed = Date.parse(occurredAt);
    if (!Number.isFinite(parsed)) return occurredAt;
    const date = new Date(parsed);
    const timeLabel = formatFaTimeLabel(occurredAt);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const diffDays = Math.round((startOfToday - startOfTarget) / 86_400_000);

    if (diffDays === 0) return `امروز ${timeLabel}`.trim();
    if (diffDays === 1) return `دیروز ${timeLabel}`.trim();
    const jalaliLabel = formatJalaliDateLabel(occurredAt);
    return `${jalaliLabel} ${timeLabel}`.trim();
  };

  const displayActivities: ActivityLogItem[] =
    liveActivities && liveActivities.length > 0
      ? liveActivities.map((act) => ({
          id: act.id,
          time: formatActivityTime(act.occurred_at),
          description: act.title + (act.description ? `: ${act.description}` : ""),
        }))
      : [];

  const handleVisitConfirmed = (
    date: string,
    time: string,
    status: "visit" | "followup" | "visited",
  ) => {
    if (status === "visited") {
      updateStageMutation.mutate({ status: "visited" });
      return;
    }

    const normalizeDigits = (val: string) =>
      val.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
    const normalizedDate = normalizeDigits(date);
    if (!normalizedDate.trim()) return;
    const normalizedTime = normalizeDigits(time) || "18:00";

    let scheduledAt = "";
    try {
      const jalaliObj = new DateObject({
        date: normalizedDate,
        format: "YYYY/MM/DD",
        calendar: persian,
      });
      const gregorianDate = jalaliObj.convert(gregorian, gregorianEn).format("YYYY-MM-DD");
      const [hh = "18", mm = "00"] = normalizedTime.split(":");
      scheduledAt = `${gregorianDate}T${hh.padStart(2, "0")}:${mm.padStart(2, "0")}:00+03:30`;
    } catch {
      const [hh = "18", mm = "00"] = normalizedTime.split(":");
      const today = new Date().toISOString().slice(0, 10);
      scheduledAt = `${today}T${hh.padStart(2, "0")}:${mm.padStart(2, "0")}:00+03:30`;
    }

    updateStageMutation.mutate({
      status,
      scheduled_at: scheduledAt,
    });
  };

  const handleCancelConfirmed = (cancelReasonId: number) => {
    updateStageMutation.mutate({
      status: "cancel",
      cancel_reason_id: cancelReasonId,
    });
  };

  const handleNoteSubmit = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    createNoteMutation.mutate(trimmed, {
      onSuccess: () => setNote(""),
    });
  };

  return (
    <PageFrame
      className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar backTo={backTo} className="[&_a]:text-on-surface" title="جزئیات سرنخ" />

      <main className="bg-surface-container min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <ViewAdLeadProfileCard lead={resolvedLead} />
        <div className="bg-surface-container h-4" />
        <ViewAdLeadStatusSection
          cancelReasons={cancelReasons}
          initialDate={initialVisitDate}
          initialStatus={resolvedLead.status || "قرار بازدید"}
          initialTime={initialVisitTime}
          isSubmitting={updateStageMutation.isPending}
          onCancelConfirmed={handleCancelConfirmed}
          onVisitConfirmed={handleVisitConfirmed}
        />
        <div className="bg-surface-container h-4" />
        <ViewAdLeadNotesSection
          canSubmit={note.trim() !== savedNote.trim()}
          isSubmitting={createNoteMutation.isPending}
          note={note}
          onChange={setNote}
          onSubmit={handleNoteSubmit}
        />
        <div className="bg-surface-container h-4" />
        <ViewAdLeadActivitySection activities={displayActivities} />
      </main>

      <div className="bg-surface shrink-0 px-4 py-3 shadow-[0_-4px_8px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-3">
          <Button
            unstyled
            className="bg-primary text-on-primary flex items-center justify-center gap-2 rounded-[10px] py-2.5 text-sm font-medium"
            onClick={() => {
              if (resolvedLead.phone) {
                window.location.href = `tel:${resolvedLead.phone}`;
              }
            }}
            type="button"
          >
            <LinearCall className="h-5 w-5" />
            <span>تماس</span>
          </Button>
          <Button
            unstyled
            className="border-primary text-primary flex items-center justify-center gap-2 rounded-[10px] border py-2.5 text-sm font-medium"
            onClick={() => navigate("/chat")}
            type="button"
          >
            <LinearChat className="h-5 w-5" />
            <span>چت</span>
          </Button>
        </div>
      </div>
    </PageFrame>
  );
}

export default ViewAdLeadDetailsPage;
