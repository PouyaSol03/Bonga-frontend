import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";
import LinearNoteAdd from "../../../../shared/icons/LinearNoteAdd";

interface ViewAdLeadNotesSectionProps {
  note: string;
  onChange: (note: string) => void;
  onSubmit?: () => void;
  isSubmitting?: boolean;
  canSubmit?: boolean;
}

export function ViewAdLeadNotesSection({
  note,
  onChange,
  onSubmit,
  isSubmitting = false,
  canSubmit = true,
}: ViewAdLeadNotesSectionProps) {
  return (
    <section className="bg-surface flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <LinearNoteAdd className="text-on-surface-variant h-6 w-6" />
        <Typography
          as="h3"
          variant="label"
          size="large"
          weight="medium"
          className="text-on-surface"
        >
          یادداشت
        </Typography>
      </div>

      <div className="border-surface-container bg-surface focus-within:border-primary flex flex-col gap-2 rounded-xl border p-3 transition-colors">
        <textarea
          value={note}
          onChange={(e) => onChange(e.target.value)}
          placeholder="اطلاعات بیشتر را وارد کنید..."
          rows={3}
          className="text-on-surface placeholder:text-on-surface-variant-low min-h-[76px] w-full resize-none border-none bg-transparent text-sm focus:outline-none"
        />

        {onSubmit ? (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="small"
              radius="medium"
              disabled={isSubmitting || !note.trim() || !canSubmit}
              loading={isSubmitting}
              onClick={onSubmit}
            >
              ثبت یادداشت
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
