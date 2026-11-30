/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_BASE_URL_V2?: string;
  readonly VITE_WEBSOCKET_BASE_URL?: string;
  readonly VITE_NESHAN_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "@neshan-maps-platform/leaflet" {
  import type * as Leaflet from "leaflet";
  const NeshanLeaflet: typeof Leaflet;
  export default NeshanLeaflet;
}
