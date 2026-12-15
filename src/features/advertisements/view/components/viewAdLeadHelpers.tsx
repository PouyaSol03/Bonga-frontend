const LEAD_STATUS_BADGE_CLASSES: Record<string, string> = {
  جدید: "bg-error/10 text-error",
  پیگیری: "bg-warning/10 text-warning",
  "قرار بازدید": "bg-tertiary/10 text-tertiary",
  بازدید: "bg-tertiary/10 text-tertiary",
};

/** Returns Tailwind classes for a lead status badge. */
export function getLeadStatusBadgeClass(status: string): string {
  return LEAD_STATUS_BADGE_CLASSES[status] ?? "bg-surface-container text-on-surface-variant";
}

/** Shared circular avatar with initial-letter fallback for lead cards. */
export function LeadAvatar({ name, avatarUrl }: { name: string; avatarUrl?: string }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="bg-surface-container border-outline h-14 w-14 shrink-0 rounded-full border object-cover"
        onError={(e) => {
          (e.target as HTMLElement).style.display = "none";
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="bg-primary/10 text-primary border-primary/20 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border text-base font-bold"
    >
      {name?.trim().slice(0, 1) || ""}
    </div>
  );
}
