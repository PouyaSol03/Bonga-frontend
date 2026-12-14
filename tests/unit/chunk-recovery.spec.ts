import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { isChunkLoadError, tryRecoverFromChunkError } from "../../src/app/router/chunkRecovery";

describe("chunkRecovery", () => {
  const reloadMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-14T12:00:00Z"));
    window.sessionStorage.clear();
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    reloadMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function setEntryScript(src: string) {
    const script = document.createElement("script");
    script.type = "module";
    script.src = src;
    document.head.appendChild(script);
  }

  test("identifies dynamic import and CSS preload errors", () => {
    expect(
      isChunkLoadError(
        new TypeError("Failed to fetch dynamically imported module: https://neshoono.com/assets/x.js"),
      ),
    ).toBe(true);
    expect(isChunkLoadError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
    expect(isChunkLoadError(new Error("Regular render error"))).toBe(false);
  });

  test("reloads once for a build and blocks subsequent reloads for the same build even after 10s", () => {
    setEntryScript("/assets/index-BUILD_A.js");

    expect(tryRecoverFromChunkError(reloadMock)).toBe(true);
    expect(reloadMock).toHaveBeenCalledTimes(1);

    // Even after 60 seconds, persistent failures on the same build must not loop.
    vi.advanceTimersByTime(60_000);

    expect(tryRecoverFromChunkError(reloadMock)).toBe(false);
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });

  test("allows recovery for a newly deployed build after cooldown, but blocks within cooldown", () => {
    setEntryScript("/assets/index-BUILD_A.js");
    expect(tryRecoverFromChunkError(reloadMock)).toBe(true);
    expect(reloadMock).toHaveBeenCalledTimes(1);

    // Simulate reload landing on a new build immediately; within 10s cooldown it must not reload again.
    document.head.innerHTML = "";
    setEntryScript("/assets/index-BUILD_B.js");
    vi.advanceTimersByTime(2_000);
    expect(tryRecoverFromChunkError(reloadMock)).toBe(false);
    expect(reloadMock).toHaveBeenCalledTimes(1);

    // Later in the session on BUILD_B, a fresh deploy/failure after cooldown is allowed to recover once.
    vi.advanceTimersByTime(10_000);
    expect(tryRecoverFromChunkError(reloadMock)).toBe(true);
    expect(reloadMock).toHaveBeenCalledTimes(2);
  });
});
