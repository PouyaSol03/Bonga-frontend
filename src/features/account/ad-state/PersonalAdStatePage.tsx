import { useNavigate } from "react-router";
import { useActiveAuthRole } from "../../../shared/auth/use-active-auth-role";
import {
  INDEPENDENT_CONSULTANT,
  REAL_ESTATE_CONSULTANT,
} from "../../../shared/constants/roles.constants";
import { TopBar } from "../../../shared/components/TopBar";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { Typography } from "../../../shared/ui/Typography";
import {
  usePublicAgencyDetailQuery,
  usePublicAgentDetailQuery,
} from "../../agencies/api/agency.hooks";
import { useMyAdvertisementDetailQuery } from "../../advertisements/api/advertisement.hooks";
import {
  useAdvertisementArchiveStatusQuery,
  useAdvertisementReRegisterStatusQuery,
  useAdvertisementSubmitResultStatusQuery,
} from "../../advertisements/api/agency-advertise-assignment.hooks";
import type { AdCardData } from "../../advertisements/components/AdCard";
import "../../advertisements/components/AdCard.css";
import { ActionDivider } from "../ad-state/ActionDivider";
import { AgencyActionsFooter } from "../ad-state/AgencyActionsFooter";
import { getStateActions } from "../ad-state/stateActions";
import { StateAdAction } from "../ad-state/StateAdAction";
import { StateAdSummary } from "../ad-state/StateAdSummary";
import { getMyAdStatusInfo } from "../myAdsStatus";
import { ManagerPublisherCard } from "./ManagerPublisherCard";
import type { ManagerPublisher } from "./types";
import { useManagerPublisher } from "./useManagerPublisher";
import { PersonalAdNotices } from "./PersonalAdNotices";
import { PersonalAdSheets } from "./PersonalAdSheets";
import { usePersonalAdMutations } from "./usePersonalAdMutations";

export function PersonalAdStatePage({
  statusInfo,
  sourceAd,
  card,
  adId,
  backTo,
  backState,
  handleBack,
  detailQuery,
  reRegisterStatusQuery,
  archiveStatusQuery,
  submitResultStatusQuery,
  showAgencyBottomBar,
  handleCallAgency,
  handleSendMessage,
}: {
  sourceAd?: Record<string, unknown>;
  card: AdCardData;
  adId?: string;
  backTo: string;
  backState?: { tab?: string };
  handleBack: () => void;
  detailQuery: ReturnType<typeof useMyAdvertisementDetailQuery>;
  reRegisterStatusQuery: ReturnType<typeof useAdvertisementReRegisterStatusQuery>;
  archiveStatusQuery: ReturnType<typeof useAdvertisementArchiveStatusQuery>;
  submitResultStatusQuery: ReturnType<typeof useAdvertisementSubmitResultStatusQuery>;
  showAgencyBottomBar: boolean;
  handleCallAgency: () => void;
  handleSendMessage: () => void;
  statusInfo: ReturnType<typeof getMyAdStatusInfo>;
}) {
  const activeRole = useActiveAuthRole();
  const isIndependentConsultant = activeRole === INDEPENDENT_CONSULTANT;
  const isConsultant =
    activeRole === REAL_ESTATE_CONSULTANT || isIndependentConsultant;
  const { agencyRoleLabel, publisher: fallbackPublisher } = useManagerPublisher(
    sourceAd,
    isIndependentConsultant,
  );

  const publisherAgentId =
    typeof sourceAd?.publisher_agent_id === "number" ||
    typeof sourceAd?.publisher_agent_id === "string"
      ? sourceAd.publisher_agent_id
      : undefined;
  const publisherAgencyId =
    typeof sourceAd?.publisher_agency_id === "number" ||
    typeof sourceAd?.publisher_agency_id === "string"
      ? sourceAd.publisher_agency_id
      : undefined;

  const publicAgentQuery = usePublicAgentDetailQuery({
    id: publisherAgentId,
    enabled: isConsultant && Boolean(publisherAgentId),
  });
  const publicAgencyQuery = usePublicAgencyDetailQuery({
    id: publisherAgencyId,
    enabled: isConsultant && !publisherAgentId && Boolean(publisherAgencyId),
  });

  const resolvedPublisher: ManagerPublisher | undefined = (() => {
    if (publisherAgentId && publicAgentQuery.data) {
      const agent = publicAgentQuery.data as unknown as Record<string, unknown>;
      const fullName =
        (typeof agent.full_name === "string" && agent.full_name.trim()) ||
        (typeof agent.name === "string" && agent.name.trim()) ||
        fallbackPublisher?.name ||
        "مشاور";
      const avatar =
        typeof agent.avatar === "string" && agent.avatar.trim()
          ? agent.avatar
          : undefined;
      return {
        id: `consultant:${publisherAgentId}`,
        type: "consultant",
        name: fullName,
        image: avatar,
      };
    }

    if (publisherAgencyId && publicAgencyQuery.data) {
      const agency = publicAgencyQuery.data as unknown as Record<string, unknown>;
      const agencyName =
        (typeof agency.name === "string" && agency.name.trim()) ||
        fallbackPublisher?.name ||
        "آژانس";
      const logo =
        (typeof agency.logo === "string" && agency.logo.trim()) ||
        (typeof agency.img === "string" && agency.img.trim()) ||
        undefined;
      return {
        id: `agency:${publisherAgencyId}`,
        type: "agency",
        name: agencyName,
        image: logo,
      };
    }

    return fallbackPublisher;
  })();

  const {
    isCancelAssignmentModalOpen,
    setIsCancelAssignmentModalOpen,
    isRepostChoiceModalOpen,
    setIsRepostChoiceModalOpen,
    isReassignAgencyModalOpen,
    setIsReassignAgencyModalOpen,
    isStopPublishModalOpen,
    setIsStopPublishModalOpen,
    cancelAssignmentMutation,
    restoreArchivedMutation,
    republishPersonalMutation,
    reassignAgencyMutation,
    createStopRequestMutation,
    cancelStopRequestMutation,
    confirmDealResultMutation,
  } = usePersonalAdMutations();
  const actions = getStateActions(
    statusInfo.key,
    adId ?? String(card.id),
    false,
    sourceAd,
    () => setIsStopPublishModalOpen(true),
    backTo,
    useNavigate(),
  );

  return (
    <PageFrame
      className="bg-surface-container text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar
        backState={backState}
        backTo={backTo}
        className="[&_a]:text-on-surface"
        onBack={handleBack}
        title="مدیریت آگهی"
      />

      <main className="bg-surface-container flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <section
          className="bg-surface shrink-0 px-4 pt-4 pb-4"
          aria-label={card.title}
        >
          <div className="flex justify-start">
            <Typography
              as="span"
              variant="label"
              size="medium"
              weight="medium"
              className={`inline-flex h-10 items-center rounded-lg px-4 text-sm leading-5 font-medium ${statusInfo.badgeClassName}`}
            >
              {statusInfo.label}
            </Typography>
          </div>

          <StateAdSummary ad={sourceAd} card={card} />

          <PersonalAdNotices
            statusInfo={statusInfo}
            sourceAd={sourceAd}
            card={card}
            backTo={backTo}
            adId={adId}
            detailQuery={detailQuery}
            reRegisterStatusQuery={reRegisterStatusQuery}
            archiveStatusQuery={archiveStatusQuery}
            submitResultStatusQuery={submitResultStatusQuery}
            restoreArchivedMutation={restoreArchivedMutation}
            cancelStopRequestMutation={cancelStopRequestMutation}
            confirmDealResultMutation={confirmDealResultMutation}
            setIsCancelAssignmentModalOpen={setIsCancelAssignmentModalOpen}
            setIsRepostChoiceModalOpen={setIsRepostChoiceModalOpen}
          />
        </section>

        <div className="bg-surface-container h-2 shrink-0" aria-hidden="true" />

        {isConsultant ? (
          <section
            className="bg-surface mb-2 shrink-0 px-4 pt-4 pb-4"
            aria-label="منتشر کننده آگهی"
          >
            <Typography
              as="h2"
              variant="title"
              size="medium"
              weight="semibold"
              className="text-on-surface mb-3 text-right text-base leading-6 font-semibold"
            >
              منتشر کننده آگهی
            </Typography>
            <ManagerPublisherCard
              agencyRoleLabel={
                isIndependentConsultant ? "مشاور مستقل" : agencyRoleLabel
              }
              publisher={resolvedPublisher}
            />
          </section>
        ) : null}

        <section
          className="bg-surface min-h-[300px] flex-1 shrink-0"
          aria-label="عملیات آگهی"
        >
          {actions.map((action, index) => (
            <div key={action.label}>
              <StateAdAction
                action={action}
                ad={sourceAd}
                card={card}
                deleteCompleteTo={backTo}
                returnTo={backTo}
                backTo={backTo}
              />
              {index < actions.length - 1 ? <ActionDivider /> : null}
            </div>
          ))}
        </section>
      </main>

      {showAgencyBottomBar ? (
        <AgencyActionsFooter onCallAgency={handleCallAgency} onSendMessage={handleSendMessage} />
      ) : null}

      <PersonalAdSheets
        adId={adId}
        card={card}
        detailQuery={detailQuery}
        isCancelAssignmentModalOpen={isCancelAssignmentModalOpen}
        setIsCancelAssignmentModalOpen={setIsCancelAssignmentModalOpen}
        isRepostChoiceModalOpen={isRepostChoiceModalOpen}
        setIsRepostChoiceModalOpen={setIsRepostChoiceModalOpen}
        isReassignAgencyModalOpen={isReassignAgencyModalOpen}
        setIsReassignAgencyModalOpen={setIsReassignAgencyModalOpen}
        isStopPublishModalOpen={isStopPublishModalOpen}
        setIsStopPublishModalOpen={setIsStopPublishModalOpen}
        cancelAssignmentMutation={cancelAssignmentMutation}
        republishPersonalMutation={republishPersonalMutation}
        reassignAgencyMutation={reassignAgencyMutation}
        createStopRequestMutation={createStopRequestMutation}
      />
    </PageFrame>
  );
}
