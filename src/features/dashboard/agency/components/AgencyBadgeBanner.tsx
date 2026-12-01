import {
  DashboardBadgeBanner,
  type DashboardBadgeBannerProps,
} from "../../components/DashboardBadgeBanner";
import { getAgencyRankingLevel } from "../../utils/rankingLevels";

interface AgencyBadgeBannerProps extends DashboardBadgeBannerProps {}

export function AgencyBadgeBanner(props: AgencyBadgeBannerProps) {
  const level = getAgencyRankingLevel({ levelTitle: props.badgeName });
  return (
    <DashboardBadgeBanner
      categoryLabel="نشان آژانس"
      badgeName={props.badgeName ?? level.title}
      imageSrc={props.imageSrc ?? level.image}
      to="/account/dashboard/ranking?from=dashboard"
      {...props}
    />
  );
}
