const CHUNK_RELOAD_STORAGE_KEY = "bonga_chunk_reload_ts";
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

/**
 * Reloads the page at most once per cooldown window so stale deployments
 * recover cleanly without entering an infinite reload loop.
 */
export function tryRecoverFromChunkError(): boolean {
  if (typeof window === "undefined") return false;

  const now = Date.now();
  try {
    const rawLastReload = window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    const lastReload = rawLastReload ? Number(rawLastReload) : 0;
    if (Number.isFinite(lastReload) && now - lastReload < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
  } catch {
    // If sessionStorage is unavailable, avoid blind reloads to prevent loops.
    return false;
  }

  window.location.reload();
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
