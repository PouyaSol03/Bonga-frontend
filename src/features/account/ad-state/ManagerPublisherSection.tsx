import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import "../../advertisements/components/AdCard.css";
import { ManagerPublisherCard } from "./ManagerPublisherCard";
import { ChevronLeftIcon } from "../ad-state/StateIcons";
import type { ManagerPublisher } from "../ad-state/types";

export function ManagerPublisherSection({
  agencyRoleLabel,
  publisher,
  onOpen,
}: {
  agencyRoleLabel?: string;
  publisher?: ManagerPublisher;
  onOpen: () => void;
}) {
  return (
    <section className="bg-surface px-4 pt-4 pb-4" aria-label="مسئول آگهی">
      <Typography
        as="h2"
        variant="label"
        size="large"
        weight="medium"
        className="text-on-surface m-0"
      >
        مسئول آگهی (مشاور مسئول)
      </Typography>
      <div className="mt-3">
        <ManagerPublisherCard agencyRoleLabel={agencyRoleLabel} publisher={publisher} />

        <Button
          unstyled
          className="border-primary bg-surface text-primary active:bg-primary-container mt-3 inline-flex h-10 w-full items-center justify-center gap-1 rounded-lg border text-sm font-medium"
          onClick={onOpen}
          type="button"
        >
          تغییر مشاور مسئول
          <ChevronLeftIcon className="h-5 w-5" />
        </Button>
      </div>
    </section>
  );
}
