export function DashboardSkeleton({
  isAgencyConsultant = false,
}: {
  isAgencyConsultant?: boolean;
}) {
  const creditCols = isAgencyConsultant ? 3 : 4;

  return (
    <div aria-hidden="true" className="bg-surface-container min-h-full pb-6 [direction:rtl]">
      <main className="mx-auto flex flex-col gap-3.5 px-4 pt-3">
        {/* 1. Credits Card Skeleton */}
        <section className="bg-surface w-full rounded-[16px] shadow-sm">
          <div className="mb-2.5 pt-4 pr-4">
            <div className="animate-skeleton h-5 w-20 rounded-md" />
          </div>
          <div className="flex items-stretch pb-4">
            {Array.from({ length: creditCols }).map((_, idx) => (
              <div key={idx} className="flex flex-1 items-center">
                <div className="flex flex-1 flex-col items-center gap-2 px-2 py-1">
                  <div className="animate-skeleton h-9 w-9 rounded-full" />
                  <div className="animate-skeleton h-3.5 w-12 rounded-md" />
                  <div className="animate-skeleton h-5 w-8 rounded-md" />
                  <div className="animate-skeleton h-3.5 w-10 rounded-full" />
                </div>
                {idx < creditCols - 1 ? <div className="bg-outline/60 my-2 w-px self-stretch" /> : null}
              </div>
            ))}
          </div>
        </section>

        {/* 2. Urgent Actions Skeleton */}
        <section className="bg-surface w-full rounded-[16px] p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="animate-skeleton h-5 w-28 rounded-md" />
            <div className="animate-skeleton h-4 w-16 rounded-md" />
          </div>
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface-container/60 flex items-center justify-between gap-3 rounded-xl p-3"
              >
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="animate-skeleton h-4 w-32 rounded-md" />
                  <div className="animate-skeleton h-3.5 w-44 rounded-md" />
                </div>
                <div className="animate-skeleton h-7 w-10 shrink-0 rounded-lg" />
              </div>
            ))}
          </div>
        </section>

        {/* 3. Badge Banner Skeleton */}
        <section className="bg-surface flex h-[64px] w-full items-center justify-between rounded-[16px] px-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="animate-skeleton h-10 w-10 shrink-0 rounded-xl" />
            <div className="flex flex-col gap-1.5">
              <div className="animate-skeleton h-3.5 w-20 rounded-md" />
              <div className="animate-skeleton h-4 w-32 rounded-md" />
            </div>
          </div>
          <div className="animate-skeleton h-5 w-5 shrink-0 rounded-full" />
        </section>

        {/* 4. Reports Teaser Skeleton */}
        <section className="bg-surface flex w-full flex-col gap-3 rounded-[16px] p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="animate-skeleton h-5 w-32 rounded-md" />
              <div className="animate-skeleton h-3.5 w-48 rounded-md" />
            </div>
            <div className="animate-skeleton h-[54px] w-[112px] shrink-0 rounded-xl" />
          </div>
          <div className="animate-skeleton h-10 w-full rounded-[10px]" />
        </section>

        {/* 5. Notifications Skeleton */}
        <section className="bg-surface flex w-full flex-col gap-3 rounded-[16px] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="animate-skeleton h-5 w-20 rounded-md" />
            <div className="animate-skeleton h-4 w-16 rounded-md" />
          </div>
          <div className="flex items-start gap-3">
            <div className="animate-skeleton h-10 w-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="animate-skeleton h-4 w-36 rounded-md" />
              <div className="animate-skeleton h-3.5 w-full rounded-md" />
              <div className="animate-skeleton h-3 w-20 rounded-md" />
            </div>
          </div>
        </section>

        {/* 6. Recent Ads Skeleton */}
        <section className="bg-surface flex w-full flex-col gap-3 rounded-[16px] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="animate-skeleton h-5 w-28 rounded-md" />
            <div className="animate-skeleton h-4 w-16 rounded-md" />
          </div>
          <div className="animate-skeleton h-[224px] w-full rounded-2xl" />
          <div className="animate-skeleton h-5 w-3/4 rounded-md" />
          <div className="flex items-center gap-2">
            <div className="animate-skeleton h-4 w-16 rounded-md" />
            <div className="animate-skeleton h-4 w-16 rounded-md" />
            <div className="animate-skeleton h-4 w-16 rounded-md" />
          </div>
          <div className="animate-skeleton h-5 w-32 rounded-md" />
        </section>
      </main>
    </div>
  );
}

export function DashboardReportsSkeleton({ isManager = false }: { isManager?: boolean }) {
  return (
    <div aria-hidden="true" className="flex w-full flex-col gap-4 [direction:rtl]">
      {/* 1. Published Ads Pie Chart Skeleton */}
      <section className="bg-surface w-full p-4">
        <div className="flex items-center justify-between">
          <div className="animate-skeleton h-5 w-40 rounded-md" />
          <div className="animate-skeleton h-7 w-16 rounded-lg" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <div className="animate-skeleton h-6 w-12 rounded-md" />
          <div className="animate-skeleton h-4 w-24 rounded-md" />
        </div>
        <div className="mt-4 flex justify-center">
          <div className="animate-skeleton h-[148px] w-[148px] rounded-full" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 pt-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div className="animate-skeleton h-3.5 w-16 rounded-md" />
              <div className="animate-skeleton h-5 w-10 rounded-md" />
            </div>
          ))}
        </div>
      </section>

      {/* 2. Views Bar Chart Skeleton */}
      <section className="bg-surface w-full p-4">
        <div className="flex items-center justify-between">
          <div className="animate-skeleton h-5 w-32 rounded-md" />
          <div className="animate-skeleton h-7 w-16 rounded-lg" />
        </div>
        <div className="mt-4 h-44 w-full">
          <div className="animate-skeleton h-full w-full rounded-xl" />
        </div>
      </section>

      {/* 3. Consultants Bar Chart Skeleton (Manager only) */}
      {isManager ? (
        <section className="bg-surface w-full p-4">
          <div className="flex items-center justify-between">
            <div className="animate-skeleton h-5 w-36 rounded-md" />
            <div className="animate-skeleton h-7 w-16 rounded-lg" />
          </div>
          <div className="mt-4 h-44 w-full">
            <div className="animate-skeleton h-full w-full rounded-xl" />
          </div>
        </section>
      ) : null}

      {/* 4. Registration Progress Line Chart Skeleton */}
      <section className="bg-surface w-full p-4">
        <div className="flex items-center justify-between">
          <div className="animate-skeleton h-5 w-40 rounded-md" />
          <div className="animate-skeleton h-7 w-16 rounded-lg" />
        </div>
        <div className="mt-4 h-44 w-full">
          <div className="animate-skeleton h-full w-full rounded-xl" />
        </div>
      </section>

      {/* 5. Conversion Funnel Skeleton */}
      <section className="bg-surface w-full p-4">
        <div className="animate-skeleton mb-4 h-5 w-32 rounded-md" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="animate-skeleton h-11 w-full rounded-xl" />
          ))}
        </div>
      </section>
    </div>
  );
}
