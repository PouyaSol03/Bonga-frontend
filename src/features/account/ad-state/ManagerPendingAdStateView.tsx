import { ConcentricCirclesBackground } from "../../../shared/components/ConcentricCirclesBackground";
import { TopBar } from "../../../shared/components/TopBar";
import LinearBuilding2 from "../../../shared/icons/LinearBuilding2";
import LinearUserSolid from "../../../shared/icons/LinearUserSolid";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { readText } from "../../../shared/lib/textUtils";
import { Typography } from "../../../shared/ui/Typography";
import type { AdCardData } from "../../advertisements/components/AdCard";
import "../../advertisements/components/AdCard.css";
import { ActionDivider } from "./ActionDivider";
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
  const categorySubtitle =
    readText(
      ad?.category ??
        ad?.category_title ??
        ad?.categoryTitle ??
        ad?.category_name ??
        ad?.categoryName,
    ) || "—";

  const publisherRoleLabel = publisher
    ? publisher.type === "agency"
      ? agencyRoleLabel
      : "مشاور مسئول"
    : "—";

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

          <div className="mt-4 flex h-12 items-center gap-4 [direction:rtl]">
            <div
              aria-hidden="true"
              className={`ad-card__image ${card.imageClassName} h-12 w-[72px] shrink-0 rounded-lg bg-cover bg-center`}
              style={card.imageUrl ? { backgroundImage: `url(${card.imageUrl})` } : undefined}
            />
            <div className="min-w-0 flex-1 text-right">
              <Typography
                as="p"
                variant="body"
                size="small"
                weight="regular"
                className="text-on-surface-variant m-0 truncate text-xs leading-4 font-normal"
              >
                {categorySubtitle}
              </Typography>
              <Typography
                as="h2"
                variant="title"
                size="small"
                weight="medium"
                className="text-on-surface m-0 mt-1 truncate text-sm leading-5 font-medium"
              >
                {card.title}
              </Typography>
            </div>
          </div>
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

            <div className="bg-surface-container-high relative mt-4 flex h-[88px] min-h-[88px] items-center overflow-hidden rounded-2xl px-4 select-none">
              <ConcentricCirclesBackground />

              <div className="relative z-10 flex w-full items-center gap-4 [direction:rtl]">
                <div className="bg-surface text-on-surface-variant-low grid h-[70px] w-[70px] shrink-0 place-items-center overflow-hidden rounded-full">
                  {publisher?.image ? (
                    <img
                      alt={publisher.name}
                      className={`h-full w-full ${
                        publisher.type === "agency" ? "object-contain p-2" : "object-cover"
                      }`}
                      draggable={false}
                      src={publisher.image}
                    />
                  ) : publisher?.type === "agency" ? (
                    <LinearBuilding2 className="h-7 w-7" />
                  ) : (
                    <LinearUserSolid className="h-7 w-7" />
                  )}
                </div>

                <div className="min-w-0 flex-1 text-right">
                  <Typography
                    as="p"
                    variant="label"
                    size="large"
                    weight="semibold"
                    className="text-on-surface m-0 truncate"
                  >
                    {publisher?.name ?? "مسئول آگهی مشخص نیست"}
                  </Typography>
                  <Typography
                    as="p"
                    variant="label"
                    size="medium"
                    weight="medium"
                    className="text-on-surface-variant-low m-0 mt-1"
                  >
                    {publisherRoleLabel}
                  </Typography>
                </div>
              </div>
            </div>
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
