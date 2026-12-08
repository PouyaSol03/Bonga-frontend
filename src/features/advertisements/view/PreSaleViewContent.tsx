import { DetailSection, MoreLink, PropertyGrid } from "./viewAdComponents";
import { PropertyOverviewBadges } from "./components/PropertyOverviewBadges";
import { Typography } from "../../../shared/ui/Typography";
import type { ViewAdDetails, ViewAdProjectDetailVariant } from "./viewAdTypes";
import { getCurrentViewAdBasePath } from "./viewAdDetails";
import { DescriptionSection } from "./page/DescriptionSection";
import { FacilitiesSection } from "./page/FacilitiesSection";


function ProjectDetailsCard({ details }: { details: ViewAdProjectDetailVariant[] }) {
  const first = details[0];
  if (!first) return null;

  return (
    <div className="border-surface-container bg-surface mt-6 rounded-xl border p-4 [direction:rtl]">
      <Typography as="p" variant="label" size="large" weight="semibold" className="text-on-surface">
        {first.meterageTitle}
      </Typography>
      <div className="mt-4 space-y-4 text-right">
        <ChipRow label="موجود در طبقات:" values={first.floors} />
        <ChipRow label="نوع اتاق:" values={[first.roomLabel]} />
        <ChipRow label="نوع موقعیت:" values={first.positions} />
      </div>
    </div>
  );
}

function ChipRow({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="border-outline/40 flex flex-wrap items-center gap-2 border-b border-dashed pb-3 [direction:rtl] last:border-0">
      <Typography as="span" variant="label" size="medium" weight="medium" className="text-on-surface-variant-low">
        {label}
      </Typography>
      {values.filter(Boolean).map((value) => (
        <span
          key={value}
          className="bg-surface-container-high text-on-surface rounded-lg px-3 py-1 text-sm"
        >
          {value}
        </span>
      ))}
    </div>
  );
}

export function PreSaleViewContent({
  adId,
  details,
  mapPosition,
}: {
  adId: string;
  details: ViewAdDetails;
  mapPosition?: { latitude: number; longitude: number } | null;
}) {
  const info = details.propertyInfoPreview
    .filter((item) => !item.label.includes("رتبه"))
    .map((item) => (item.label === "نوع پروژه" ? { ...item, fullWidth: true } : item));

  return (
    <>
      <section className="border-surface-container bg-surface border-t-8 px-4 py-4 [direction:rtl]">
        <Typography
          as="h2"
          variant="title"
          size="medium"
          weight="semibold"
          className="text-on-surface"
        >
          اطلاعات پروژه
        </Typography>
        <PropertyGrid items={info} />
        <PropertyOverviewBadges badges={details.propertyInfoBadges} />
        <MoreLink to={`${getCurrentViewAdBasePath(adId)}/property-info`}>اطلاعات بیشتر</MoreLink>
      </section>

      <DetailSection icon="apartment" title="جزئیات پروژه">
        {details.projectDetails?.length ? (
          <ProjectDetailsCard details={details.projectDetails} />
        ) : null}
        {details.projectDetails?.length ? (
          <MoreLink to={`${getCurrentViewAdBasePath(adId)}/project-details`}>
            اطلاعات بیشتر
          </MoreLink>
        ) : null}
      </DetailSection>

      <FacilitiesSection details={details} />

      <DescriptionSection details={details} mapPosition={mapPosition ?? null} />
    </>
  );
}
