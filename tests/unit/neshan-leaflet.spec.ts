import { describe, expect, it, vi } from "vitest";
import L from "../../src/shared/lib/neshanLeaflet";

describe("neshanLeaflet adapter", () => {
  it("initializes Neshan map with the configured API key and strips Neshan logo/attribution", () => {
    const requests: Array<{ method: string; url: string; apiKey?: string }> = [];
    vi.stubGlobal(
      "XMLHttpRequest",
      class {
        open(method: string, url: string) {
          requests.push({ method, url });
        }
        setRequestHeader(header: string, value: string) {
          if (header.toLowerCase() === "api-key" && requests.length > 0) {
            requests[requests.length - 1].apiKey = value;
          }
        }
        send() {}
      },
    );

    const container = document.createElement("div");
    container.style.width = "400px";
    container.style.height = "400px";
    document.body.appendChild(container);

    const map = new L.Map(container, {
      center: [35.699739, 51.338097],
      zoom: 13,
      key: "web.cb8e0adfd5784833b4fd1e791767450c",
    } as L.MapOptions);

    expect(requests.length).toBeGreaterThan(0);
    expect(requests[0].apiKey).toBe("web.cb8e0adfd5784833b4fd1e791767450c");
    expect(container.querySelector('a[href*="neshan.org"]')).toBeNull();
    expect(container.querySelector('a[href*="maps.neshan.org"]')).toBeNull();
    expect(container.querySelector('img[src*="neshan-platform-logo"]')).toBeNull();
    expect(container.querySelector(".leaflet-control-attribution")).toBeNull();

    map.remove();
    container.remove();
  });
});
