import { useState } from "react";
import { useNavigate } from "react-router";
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
  useSingleLeadDetailsQuery,
  useLeadActivitiesQuery,
  useUpdateLeadStageMutation,
} from "../api/singleLeadApi";

interface ViewAdLeadDetailsPageProps {
  lead?: ViewAdLeadItem;
  adId?: string;
  backTo?: string;
}

const DEFAULT_ACTIVITIES: ActivityLogItem[] = [
  {
    id: "act-1",
    time: "دیروز ۱۲:۲۰",
    description: "قرار بازدید در ۱۲ اسفند ۱۴۰۴ و در ساعت ۱۸:۰۰ انجام شد.",
  },
  {
    id: "act-2",
    time: "دیروز ۱۲:۲۰",
    description: "ساعت قرار بازدید در ۱۲ اسفند ۱۴۰۴ و در ساعت ۱۸:۰۰ تنظیم شد.",
  },
];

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
  const updateStageMutation = useUpdateLeadStageMutation(currentAdId, activeLeadId);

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
          status: leadDetails.stage?.title ? String(leadDetails.stage.title) : baseLead.status,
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

  const [note, setNote] = useState(leadDetails?.notes ?? "");
  const [activities, setActivities] = useState<ActivityLogItem[]>(DEFAULT_ACTIVITIES);

  const displayActivities: ActivityLogItem[] =
    liveActivities && liveActivities.length > 0
      ? liveActivities.map((act) => ({
          id: act.id,
          time: act.occurred_at,
          description: act.title + (act.description ? `: ${act.description}` : ""),
        }))
      : activities;

  const handleVisitConfirmed = (date: string, time: string) => {
    updateStageMutation.mutate("visited");
    const newLog: ActivityLogItem = {
      id: `act-${Date.now()}`,
      time: "هم‌اکنون",
      description: `قرار بازدید در ${date} و در ساعت ${time} به عنوان انجام‌شده ثبت شد.`,
    };
    setActivities((prev) => [newLog, ...prev]);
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
          initialStatus={resolvedLead.status || "قرار بازدید"}
          onVisitConfirmed={handleVisitConfirmed}
        />
        <div className="bg-surface-container h-4" />
        <ViewAdLeadNotesSection note={note} onChange={setNote} />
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
