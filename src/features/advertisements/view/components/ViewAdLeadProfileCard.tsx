import { Typography } from "../../../../shared/ui/Typography";
import { toPersianNumber as toPersianDigits } from "../../../../shared/lib/numberUtils";
import LinearCall from "../../../../shared/icons/LinearCall";
import LinearChat from "../../../../shared/icons/LinearChat";
import LinearCalendar from "../../../../shared/icons/LinearCalendar";
import LinearClock from "../../../../shared/icons/LinearClock";
import type { ViewAdLeadItem } from "./ViewAdLeadCard";
import { getLeadStatusBadgeClass, getLeadStatusLabel, LeadAvatar } from "./viewAdLeadHelpers";

interface ViewAdLeadProfileCardProps {
  lead: ViewAdLeadItem;
}

export function ViewAdLeadProfileCard({ lead }: ViewAdLeadProfileCardProps) {
  return (
    <section
      aria-label={`اطلاعات سرنخ ${lead.name}`}
      className="bg-surface w-full p-4 text-right [direction:rtl]"
    >
      <div className="flex items-start gap-2">
        <div className="flex gap-3">
          <LeadAvatar name={lead.name} avatarUrl={lead.avatarUrl} />

          <div className="flex min-w-31.5 flex-col">
            <Typography
              as="h4"
              variant="label"
              size="large"
              weight="medium"
              className="text-on-surface-variant"
            >
              {lead.name}
            </Typography>

            <Typography
              as="span"
              variant="body"
              size="small"
              weight="regular"
              className="text-on-surface-variant-low mt-2"
            >
              {toPersianDigits(lead.phone)}
            </Typography>

            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5">
                <LinearCall className="text-on-surface-variant-low h-4 w-4" />
                <Typography
                  as="span"
                  variant="body"
                  size="small"
                  weight="medium"
                  className="text-on-surface"
                >
                  {toPersianDigits(lead.callCount)}
                </Typography>
              </span>

              <span className="inline-flex items-center gap-1 px-1.5 py-0.5">
                <LinearChat className="text-on-surface-variant-low h-4 w-4" />
                <Typography
                  as="span"
                  variant="body"
                  size="small"
                  weight="medium"
                  className="text-on-surface"
                >
                  {toPersianDigits(lead.chatCount)}
                </Typography>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start">
          <span
            className={`inline-flex items-center justify-center rounded-lg px-3 py-1 text-xs font-semibold ${getLeadStatusBadgeClass(lead.status)}`}
          >
            {getLeadStatusLabel(lead.status)}
          </span>

          {lead.date && (
            <div className="mt-2 flex items-center gap-1">
              <LinearCalendar className="text-on-surface-variant-low h-4 w-4" />
              <Typography
                as="span"
                variant="body"
                size="small"
                weight="medium"
                className="text-on-surface-variant"
              >
                {lead.date}
              </Typography>
            </div>
          )}

          {lead.time && (
            <div className="mt-2 flex items-center gap-1">
              <LinearClock className="text-on-surface-variant-low h-4 w-4" />
              <Typography
                as="span"
                variant="body"
                size="small"
                weight="medium"
                className="text-on-surface-variant"
              >
                {toPersianDigits(lead.time)}
              </Typography>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
