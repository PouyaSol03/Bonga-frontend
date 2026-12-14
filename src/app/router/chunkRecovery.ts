const CHUNK_RELOAD_STORAGE_KEY = "bonga_chunk_reload_state";
const CHUNK_RELOAD_COOLDOWN_MS = 10_000;

const CHUNK_ERROR_PATTERNS = [
  "Failed to fetch dynamically imported module",
  "Importing a module script failed",
  "error loading dynamically imported module",
  "Loading chunk",
  "Loading CSS chunk",
  "Unable to preload CSS",
  "ChunkLoadError",
];

type ReloadRecord = {
  buildId: string;
  ts: number;
};

/** Returns a stable identifier for the currently loaded entry build. */
export function getCurrentBuildId(): string {
  if (typeof document !== "undefined") {
    const entrySrc = document
      .querySelector<HTMLScriptElement>('script[type="module"][src]')
      ?.getAttribute("src");
    if (entrySrc) return entrySrc;
  }
  return import.meta.url;
}

/** Returns true when an error looks like a stale or failed dynamic import chunk fetch. */
export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === "string"
        ? error
        : "";
  if (!message) return false;
  return CHUNK_ERROR_PATTERNS.some((pattern) => message.includes(pattern));
}

function readReloadRecord(storage: Storage): ReloadRecord | null {
  const raw = storage.getItem(CHUNK_RELOAD_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ReloadRecord>;
    if (typeof parsed.buildId === "string" && Number.isFinite(parsed.ts)) {
      return { buildId: parsed.buildId, ts: parsed.ts as number };
    }
  } catch {
    // Ignore malformed storage entries.
  }
  return null;
}

/**
 * Reloads the page at most once per deployed build (and never within the
 * cooldown window) so persistent slow-network failures fall back to the retry UI
 * instead of looping infinitely.
 */
export function tryRecoverFromChunkError(
  onReload: () => void = () => window.location.reload(),
): boolean {
  if (typeof window === "undefined") return false;

  const now = Date.now();
  const buildId = getCurrentBuildId();

  try {
    const previous = readReloadRecord(window.sessionStorage);
    if (
      previous &&
      (previous.buildId === buildId || now - previous.ts < CHUNK_RELOAD_COOLDOWN_MS)
    ) {
      return false;
    }
    window.sessionStorage.setItem(
      CHUNK_RELOAD_STORAGE_KEY,
      JSON.stringify({ buildId, ts: now } satisfies ReloadRecord),
    );
  } catch {
    // If sessionStorage is unavailable, avoid blind reloads to prevent loops.
    return false;
  }

  onReload();
  return true;
}

/** Registers Vite's preloadError listener to recover from stale chunk hashes. */
export function installVitePreloadErrorHandler(): () => void {
  if (typeof window === "undefined") return () => {};

  const handlePreloadError = (event: Event) => {
    if (tryRecoverFromChunkError()) {
      event.preventDefault();
    }
  };

  window.addEventListener("vite:preloadError", handlePreloadError);
  return () => window.removeEventListener("vite:preloadError", handlePreloadError);
}
