import { Typography } from "../../../../shared/ui/Typography";
import { formatArea } from "../formatters";
import type { ProjectDetailItem } from "../helpers";
import { PublicStyleSection } from "./DetailPrimitives";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <Typography
        as="span"
        variant="label"
        size="small"
        weight="medium"
        className="block text-xs font-medium text-[#808080]"
      >
        {label}
      </Typography>
      <strong className="mt-0.5 block text-sm font-bold text-[#1a1a1a]">{value}</strong>
    </div>
  );
}

export function AdvertiseProjectDetailsSection({
  projectDetails,
}: {
  projectDetails: ProjectDetailItem[];
}) {
  if (!projectDetails.length) return null;

  return (
    <PublicStyleSection title="جزئیات واحدهای پروژه">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {projectDetails.map((item, index) => (
          <article
            className="rounded-xl border border-[#f0f0f0] bg-[#fafafa]/70 p-4 transition hover:border-[#0048c4]/30 hover:bg-white hover:shadow-xs"
            key={`project-detail-${index}`}
          >
            {projectDetails.length > 1 ? (
              <div className="mb-3 flex items-center justify-between border-b border-[#f0f0f0] pb-2">
                <span className="rounded-lg bg-[#eef4ff] px-2.5 py-1 text-xs font-bold text-[#0048c4]">
                  تیپ {new Intl.NumberFormat("fa-IR").format(index + 1)}
                </span>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              {item.meterage !== undefined && String(item.meterage).trim() !== "" ? (
                <DetailRow label="متراژ" value={formatArea(item.meterage)} />
              ) : null}
              {item.floors && item.floors.length > 0 ? (
                <DetailRow label="طبقات" value={item.floors.join("، ")} />
              ) : null}
              {item.rooms && item.rooms.length > 0 ? (
                <DetailRow label="تعداد اتاق" value={item.rooms.join("، ")} />
              ) : null}
              {item.positions && item.positions.length > 0 ? (
                <DetailRow label="موقعیت" value={item.positions.join("، ")} />
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </PublicStyleSection>
  );
}
