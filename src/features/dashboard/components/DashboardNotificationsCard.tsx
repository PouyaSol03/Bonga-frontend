import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { getApiErrorMessage } from "../../../shared/api/api";
import { queryKeys } from "../../../shared/api/query-keys";
import { useToast } from "../../../shared/hooks/useToast";
import LinearArrowLeft1 from "../../../shared/icons/LinearArrowLeft1";
import { Typography } from "../../../shared/ui/Typography";
import { useAgencyConsultantRequestDecisionMutation } from "../../agencies/api/agency.hooks";
import type { NotificationItem } from "../../notifications/api/notification.service";
import { useMarkNotificationReadMutation } from "../../notifications/api/notification.hooks";
import {
  AgencyConsultantRequestCardContent,
  getAgencyConsultantRequestDisplayState,
} from "../../notifications/components/AgencyConsultantRequestCardContent";
import { NotificationCardStandardContent } from "../../notifications/components/NotificationCardStandardContent";
import {
  getAgencyConsultantRequestAgentId,
  getNotificationPath,
} from "../../notifications/notificationRouting";
import {
  agencyConsultantRequestType,
  type AgencyConsultantRequestDecision,
} from "../../notifications/types";

export interface DashboardNotificationsCardProps {
  items?: NotificationItem[];
  viewAllTo?: string;
}

export function DashboardNotificationsCard({
  items,
  viewAllTo = "/notifications",
}: DashboardNotificationsCardProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const agencyRequestDecisionMutation = useAgencyConsultantRequestDecisionMutation();
  const markReadMutation = useMarkNotificationReadMutation();
  const [pendingAction, setPendingAction] = useState<{
    decision: AgencyConsultantRequestDecision;
    notificationId: string;
  } | null>(null);
  const [resolvedDecisions, setResolvedDecisions] = useState<
    Record<string, AgencyConsultantRequestDecision>
  >({});

  const notificationList = Array.isArray(items) ? items : [];

  const handleAgencyRequestDecision = async (
    item: NotificationItem,
    decision: AgencyConsultantRequestDecision,
  ) => {
    const notificationId = String(item.id);
    const agentId = getAgencyConsultantRequestAgentId(item);
    if (!agentId) return;

    setPendingAction({ decision, notificationId });
    try {
      await agencyRequestDecisionMutation.mutateAsync({ agentId, decision });
      setResolvedDecisions((current) => ({ ...current, [notificationId]: decision }));
      if (!item.is_read) {
        try {
          await markReadMutation.mutateAsync(notificationId);
        } catch {
          // ignore read-status failure after successful decision
        }
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      await queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      showToast(
        decision === "accept" ? "درخواست همکاری با موفقیت پذیرفته شد." : "درخواست همکاری رد شد.",
      );
    } catch (error) {
      showToast(getApiErrorMessage(error, "ثبت پاسخ درخواست همکاری ناموفق بود."), "خطا", "error");
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <section className="bg-surface mt-0.5 w-full rounded-[16px] p-4 shadow-sm [direction:rtl]">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <Typography
          as="h2"
          variant="title"
          size="small"
          weight="semibold"
          className="text-on-surface"
        >
          آخرین اعلان‌ها
        </Typography>
        <Link className="text-primary flex items-center gap-1" to={viewAllTo}>
          <Typography
            as="span"
            variant="label"
            size="small"
            weight="medium"
            className="text-primary"
          >
            مشاهده همه
          </Typography>
          <LinearArrowLeft1 className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Notifications List - Exact match to NotificationsPage standard UI */}
      <div className="flex flex-col">
        {notificationList.length > 0 ? (
          notificationList.map((item, idx) => {
            const isLast = idx === notificationList.length - 1;
            const notificationId = String(item.id ?? idx);
            const isAgencyConsultantRequest = item.type === agencyConsultantRequestType;

            if (isAgencyConsultantRequest) {
              const isResponding = pendingAction?.notificationId === notificationId;
              return (
                <article
                  key={notificationId}
                  className={`-mx-2 flex flex-col gap-2.5 rounded-lg px-2 py-3.5 ${
                    !isLast ? "border-surface-container-high border-b" : ""
                  }`}
                >
                  <AgencyConsultantRequestCardContent
                    decision={
                      resolvedDecisions[notificationId] ??
                      getAgencyConsultantRequestDisplayState(item)
                    }
                    isResponding={isResponding}
                    item={item}
                    onDecision={(decision) => void handleAgencyRequestDecision(item, decision)}
                    pendingDecision={isResponding ? pendingAction?.decision : undefined}
                  />
                </article>
              );
            }

            const actionPath = getNotificationPath(item);
            const handleOpen = () => {
              if (actionPath) {
                navigate(actionPath);
              } else {
                navigate("/notifications?from=dashboard");
              }
            };

            return (
              <article
                key={notificationId}
                className={`-mx-2 flex cursor-pointer flex-col rounded-lg px-2 py-3.5 transition-colors ${
                  !isLast ? "border-surface-container-high border-b" : ""
                }`}
                onClick={handleOpen}
              >
                <NotificationCardStandardContent item={item} onOpen={handleOpen} />
              </article>
            );
          })
        ) : (
          <div className="text-on-surface-variant-low text-body-sm py-6 text-center">اعلانی وجود ندارد</div>
        )}
      </div>
    </section>
  );
}
