import { Divider } from "./AccountMenuRow";

export function AccountSkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`bg-surface-container-high animate-pulse rounded-lg ${className}`} />;
}

export function AccountHeaderSkeleton() {
  return (
    <section
      className="bg-surface flex shrink-0 flex-col gap-3 px-4 pt-3 pb-3.5 [direction:rtl]"
      aria-label="در حال دریافت اطلاعات حساب"
    >
      {/* Role switcher chips */}
      <div className="flex w-full items-center gap-2.5 [direction:rtl]">
        <AccountSkeletonBlock className="h-11 flex-1 rounded-[14px]" />
        <AccountSkeletonBlock className="h-11 flex-1 rounded-[14px]" />
      </div>

      {/* AccountHeaderCard (h-[88px] rounded-2xl px-4) */}
      <div className="bg-surface-container-high/50 relative flex h-[88px] min-h-[88px] items-center overflow-hidden rounded-2xl px-4">
        <div className="flex w-full items-center gap-3.5 [direction:rtl]">
          <AccountSkeletonBlock className="h-[72px] w-[72px] shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2 text-right">
            <AccountSkeletonBlock className="ml-auto h-5 w-32" />
            <AccountSkeletonBlock className="ml-auto h-4 w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AccountMenuSkeleton({
  count,
  className = "",
  spacedDividers = false,
}: {
  count: number;
  className?: string;
  spacedDividers?: boolean;
}) {
  return (
    <section className={`bg-surface ${className}`} aria-label="در حال دریافت گزینه‌های حساب">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="flex h-14 items-center gap-2 p-4 [direction:ltr]">
            <AccountSkeletonBlock className="h-6 w-6 shrink-0 rounded-full" />
            <AccountSkeletonBlock className="ml-auto h-5 w-36" />
            <AccountSkeletonBlock className="h-6 w-6 shrink-0 rounded-full" />
          </div>
          {index < count - 1 ? <Divider spaced={spacedDividers} /> : null}
        </div>
      ))}
    </section>
  );
}

export function ThemeToggleSkeleton() {
  return (
    <section className="bg-surface px-4 py-1" aria-label="در حال دریافت حالت نمایش">
      <div className="flex items-center justify-between px-1 py-2 [direction:rtl]">
        <div className="flex items-center gap-2.5">
          <AccountSkeletonBlock className="h-5 w-5 shrink-0 rounded-full" />
          <AccountSkeletonBlock className="h-4 w-20" />
        </div>
        <AccountSkeletonBlock className="h-7 w-40 rounded-lg" />
      </div>
    </section>
  );
}

export function StandardAccountSkeleton() {
  return (
    <>
      <AccountHeaderSkeleton />
      <AccountMenuSkeleton count={1} />
      <div className="bg-surface-container h-4" />
      <AccountMenuSkeleton count={8} />
      <div className="bg-surface-container h-4" />
      <AccountMenuSkeleton count={4} />
      <div className="bg-surface-container h-4" />
      <ThemeToggleSkeleton />
      <div className="bg-surface-container h-4" />
      <AccountMenuSkeleton count={1} />
    </>
  );
}

export function BusinessAccountSkeleton() {
  return (
    <>
      <AccountHeaderSkeleton />
      <AccountMenuSkeleton count={9} className="pt-0.5" spacedDividers />
      <ThemeToggleSkeleton />
      <AccountMenuSkeleton count={2} />
    </>
  );
}
