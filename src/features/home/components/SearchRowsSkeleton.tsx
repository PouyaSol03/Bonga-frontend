export function SearchRowsSkeleton({ variant }: { variant: "records" | "results" }) {
  const isRecords = variant === "records";

  return (
    <div className={`bg-surface flex flex-col ${isRecords ? "" : "pt-4"}`} aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="bg-surface" key={index}>
          {isRecords ? (
            <div className="flex h-[118px] flex-col justify-center px-4 py-4">
              <div className="flex items-center justify-end gap-2">
                <div className="bg-surface-container h-6 w-6 animate-pulse rounded" />
                <div className="bg-surface-container h-5 w-32 animate-pulse rounded-full" />
              </div>
              <div className="mt-2 flex flex-wrap justify-end gap-2 pr-8">
                <div className="bg-surface-container h-6 w-24 animate-pulse rounded-md" />
                <div className="bg-surface-container h-6 w-28 animate-pulse rounded-md" />
                <div className="bg-surface-container h-6 w-20 animate-pulse rounded-md" />
              </div>
            </div>
          ) : (
            <div className="flex h-[72px] items-center justify-between gap-4 px-4">
              <div className="bg-surface-container h-4 w-16 animate-pulse rounded-full" />
              <div className="flex flex-1 flex-col items-end gap-2">
                <div className="bg-surface-container h-4 w-16 animate-pulse rounded-full" />
                <div className="bg-surface-container h-4 w-28 animate-pulse rounded-full" />
              </div>
            </div>
          )}
          {index < 5 ? (
            <div className={isRecords ? "bg-outline h-px" : "bg-outline mx-4 h-px"} />
          ) : null}
        </div>
      ))}
    </div>
  );
}
