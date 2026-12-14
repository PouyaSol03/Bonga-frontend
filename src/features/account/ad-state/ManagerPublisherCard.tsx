import { ConcentricCirclesBackground } from "../../../shared/components/ConcentricCirclesBackground";
import LinearBuilding2 from "../../../shared/icons/LinearBuilding2";
import LinearUserSolid from "../../../shared/icons/LinearUserSolid";
import { Typography } from "../../../shared/ui/Typography";
import type { ManagerPublisher } from "./types";

export function ManagerPublisherCard({
  agencyRoleLabel = "مالک",
  className = "",
  publisher,
}: {
  agencyRoleLabel?: string;
  className?: string;
  publisher?: ManagerPublisher;
}) {
  const publisherRoleLabel = publisher
    ? publisher.type === "agency"
      ? agencyRoleLabel
      : "مشاور مسئول"
    : "—";

  return (
    <div
      className={`bg-surface-container-high relative flex h-[88px] min-h-[88px] items-center overflow-hidden rounded-2xl px-4 select-none ${className}`}
    >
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
  );
}
