import NeshanL from "@neshan-maps-platform/leaflet";
import type { Map as LeafletMap, MapOptions } from "leaflet";

type NeshanMapOptions = MapOptions & {
  key?: string;
  maptype?: string;
  poi?: boolean;
  traffic?: boolean;
};

function stripNeshanBranding(container: HTMLElement | undefined | null) {
  if (!container) return;

  const brandingElements = container.querySelectorAll(
    'a[href*="neshan.org"], a[href*="maps.neshan.org"], img[src*="neshan-platform-logo"]',
  );

  brandingElements.forEach((el) => {
    let target: HTMLElement | null = el as HTMLElement;
    while (target?.parentElement && target.parentElement !== container) {
      target = target.parentElement;
    }
    if (target && target.parentElement === container && !target.className.includes("leaflet-")) {
      target.remove();
    } else {
      el.remove();
    }
  });
}

function NeshanMap(
  this: unknown,
  element: string | HTMLElement,
  options?: NeshanMapOptions,
): LeafletMap {
  const apiKey = options?.key ?? import.meta.env.VITE_NESHAN_API_KEY ?? "";
  const neshanOptions: NeshanMapOptions = {
    ...options,
    key: apiKey,
    maptype: options?.maptype ?? "neshan",
    poi: options?.poi ?? false,
    traffic: options?.traffic ?? false,
    attributionControl: false,
  };

  const instance = new (NeshanL.Map as unknown as new (
    el: string | HTMLElement,
    opts?: NeshanMapOptions,
  ) => LeafletMap)(element, neshanOptions);

  stripNeshanBranding(instance.getContainer?.());
  return instance;
}

NeshanMap.prototype = NeshanL.Map.prototype;

function createNeshanMap(element: string | HTMLElement, options?: NeshanMapOptions): LeafletMap {
  return new (NeshanMap as unknown as new (
    el: string | HTMLElement,
    opts?: NeshanMapOptions,
  ) => LeafletMap)(element, options);
}

const PatchedLeaflet = {
  ...NeshanL,
  Map: NeshanMap as unknown as typeof NeshanL.Map,
  map: createNeshanMap as unknown as typeof NeshanL.map,
};

export const {
  Control,
  control,
  Browser,
  Class,
  Evented,
  Handler,
  Mixin,
  Util,
  bind,
  extend,
  setOptions,
  stamp,
  DomEvent,
  DomUtil,
  Draggable,
  PosAnimation,
  Bounds,
  LatLng,
  LatLngBounds,
  LineUtil,
  Point,
  PolyUtil,
  Transformation,
  bounds,
  latLng,
  latLngBounds,
  point,
  transformation,
  Canvas,
  Circle,
  CircleMarker,
  DivIcon,
  DivOverlay,
  FeatureGroup,
  GeoJSON,
  GridLayer,
  Icon,
  ImageOverlay,
  Layer,
  LayerGroup,
  Marker,
  Path,
  Polygon,
  Polyline,
  Popup,
  Rectangle,
  Renderer,
  SVG,
  SVGOverlay,
  TileLayer,
  Tooltip,
  VideoOverlay,
  canvas,
  circle,
  circleMarker,
  divIcon,
  featureGroup,
  geoJSON,
  geoJson,
  gridLayer,
  icon,
  imageOverlay,
  layerGroup,
  marker,
  polygon,
  polyline,
  popup,
  rectangle,
  svg,
  svgOverlay,
  tileLayer,
  tooltip,
  videoOverlay,
  version,
} = NeshanL;

export const Map = PatchedLeaflet.Map;
export const map = PatchedLeaflet.map;
export default PatchedLeaflet;
