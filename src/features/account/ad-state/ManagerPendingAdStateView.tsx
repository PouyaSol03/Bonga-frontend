import { TopBar } from "../../../shared/components/TopBar";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { Typography } from "../../../shared/ui/Typography";
import type { AdCardData } from "../../advertisements/components/AdCard";
import "../../advertisements/components/AdCard.css";
import { ActionDivider } from "./ActionDivider";
import { ManagerAdSummary } from "./ManagerAdSummary";
import { ManagerPublisherCard } from "./ManagerPublisherCard";
import { StateAdAction } from "./StateAdAction";
import type { ManagerPublisher, StateAction } from "./types";

export function ManagerPendingAdStateView({
  actions,
  ad,
  agencyRoleLabel,
  backState,
  backTo,
  card,
  isIndependentConsultant,
  onBack,
  publisher,
}: {
  actions: StateAction[];
  ad?: Record<string, unknown>;
  agencyRoleLabel: string;
  backState?: unknown;
  backTo: string;
  card: AdCardData;
  isIndependentConsultant: boolean;
  onBack: () => void;
  publisher?: ManagerPublisher;
}) {
  return (
    <PageFrame
      className="bg-surface text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar
        backState={backState}
        backTo={backTo}
        className="[&_a]:text-on-surface"
        onBack={onBack}
        title="مدیریت آگهی"
      />

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <section className="bg-surface px-4 pt-4 pb-4" aria-label={card.title}>
          <div className="flex justify-start">
            <Typography
              as="span"
              variant="label"
              size="medium"
              weight="medium"
              className="bg-warning-container text-warning inline-flex h-10 items-center rounded-lg px-4 text-sm leading-5 font-medium"
            >
              در انتظار تأیید انتشار
            </Typography>
          </div>

          <ManagerAdSummary ad={ad} card={card} />
        </section>

        <div className="bg-surface-container h-2 shrink-0" aria-hidden="true" />

        {!isIndependentConsultant ? (
          <section className="bg-surface px-4 pt-5 pb-4" aria-label="مسئول آگهی">
            <Typography
              as="h2"
              variant="label"
              size="large"
              weight="medium"
              className="text-on-surface m-0"
            >
              مسئول آگهی
            </Typography>

            <ManagerPublisherCard
              agencyRoleLabel={agencyRoleLabel}
              className="mt-4"
              publisher={publisher}
            />
          </section>
        ) : null}

        <section className="bg-surface pt-2 pb-6" aria-label="عملیات آگهی">
          {actions.map((action, index) => (
            <div key={action.label}>
              <StateAdAction
                action={action}
                ad={ad}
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
    </PageFrame>
  );
}
