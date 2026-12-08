export function SearchMapLoadingOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[450] flex items-center justify-center bg-black/10 backdrop-blur-[1px] transition-opacity">
      <div className="bg-surface flex items-center gap-2 rounded-xl px-4 py-2.5 shadow-lg [direction:rtl]">
        <div className="border-primary h-5 w-5 animate-spin rounded-full border-2 border-t-transparent" />
        <span className="text-on-surface text-sm font-medium">در حال بارگذاری نقشه...</span>
      </div>
    </div>
  );
}
