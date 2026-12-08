import type { DetailInfoItem } from "../details/detailCore";
import { DetailInfoCheckBadges } from "./DetailInfoCards";

export function PropertyOverviewBadges({ badges }: { badges?: DetailInfoItem[] }) {
  if (!badges || badges.length === 0) return null;
  return (
    <div className="mt-6">
      <DetailInfoCheckBadges badges={badges} />
    </div>
  );
}
