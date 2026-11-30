import { memo, useMemo } from "react";
import { useMap } from "react-leaflet";
import type { SearchMapListing, SearchMapListingId } from "../searchMapData";
import { SearchMapMarker } from "../components/SearchMapMarker";
import { SearchMapClusterMarker } from "./SearchMapClusterMarker";
import type { SearchMapSingleItem } from "./searchMapClusterTypes";
import { DEFAULT_CLUSTER_MAX_ZOOM, useSearchMapClusters } from "./useSearchMapClusters";

interface SearchMapClusterLayerProps {
  listings: SearchMapListing[];
  priceMarkerListingIds: Set<SearchMapListingId>;
  seenListingIds: Set<SearchMapListingId>;
  selectedListingId: SearchMapListingId | null;
  onSelectListing: (listing: SearchMapListing) => void;
  maxZoom?: number;
  mapMaxZoom?: number;
  radius?: number;
}

const PRICE_PILL_COLLISION_X = 94;
const PRICE_PILL_COLLISION_Y = 38;
const DOT_COLLISION_PX = 18;
const MAX_VISIBLE_DOTS = 45;
const FAR_ZOOM_PRICE_LIMIT = 6;
const FAR_ZOOM_THRESHOLD = 14;

function SearchMapClusterLayerComponent({
  listings,
  priceMarkerListingIds,
  seenListingIds,
  selectedListingId,
  onSelectListing,
  maxZoom = DEFAULT_CLUSTER_MAX_ZOOM,
  mapMaxZoom = 19,
  radius = 160,
}: SearchMapClusterLayerProps) {
  const map = useMap();
  const { items, zoom, expandCluster } = useSearchMapClusters({
    listings,
    selectedListingId,
    maxZoom,
    mapMaxZoom,
    radius,
  });

  const { visiblePriceIds, visibleDotIds } = useMemo(() => {
    const chosenPills = new Set<string>();
    const chosenDots = new Set<string>();
    const placedPills: Array<{ x: number; y: number }> = [];
    const placedMarkers: Array<{ x: number; y: number }> = [];
    const singles = items.filter((item): item is SearchMapSingleItem => !item.isCluster);
    const isFarZoom = zoom < FAR_ZOOM_THRESHOLD;
    const collisionX = isFarZoom ? 104 : PRICE_PILL_COLLISION_X;
    const collisionY = isFarZoom ? 40 : PRICE_PILL_COLLISION_Y;

    const selectedItem =
      selectedListingId == null
        ? undefined
        : singles.find((item) => String(item.listing.id) === String(selectedListingId));

    if (selectedItem) {
      const point = map.latLngToContainerPoint([selectedItem.latitude, selectedItem.longitude]);
      chosenPills.add(String(selectedItem.listing.id));
      placedPills.push({ x: point.x, y: point.y });
      placedMarkers.push({ x: point.x, y: point.y });
    }

    const singlePoints = singles.map((item) => ({
      item,
      idKey: String(item.listing.id),
      point: map.latLngToContainerPoint([item.latitude, item.longitude]),
    }));

    for (const { item, idKey, point } of singlePoints) {
      if (isFarZoom && chosenPills.size >= FAR_ZOOM_PRICE_LIMIT) {
        break;
      }

      if (chosenPills.has(idKey) || !priceMarkerListingIds.has(item.listing.id)) {
        continue;
      }

      const overlaps = placedPills.some(
        (placed) =>
          Math.abs(placed.x - point.x) < collisionX &&
          Math.abs(placed.y - point.y) < collisionY,
      );

      if (!overlaps) {
        chosenPills.add(idKey);
        placedPills.push({ x: point.x, y: point.y });
        placedMarkers.push({ x: point.x, y: point.y });
      }
    }

    for (const { idKey, point } of singlePoints) {
      if (chosenDots.size >= MAX_VISIBLE_DOTS) break;
      if (chosenPills.has(idKey)) continue;

      const tooClose = placedMarkers.some(
        (placed) =>
          Math.abs(placed.x - point.x) < DOT_COLLISION_PX &&
          Math.abs(placed.y - point.y) < DOT_COLLISION_PX,
      );

      if (!tooClose) {
        chosenDots.add(idKey);
        placedMarkers.push({ x: point.x, y: point.y });
      }
    }

    return { visiblePriceIds: chosenPills, visibleDotIds: chosenDots };
  }, [items, map, priceMarkerListingIds, selectedListingId, zoom]);

  return (
    <>
      {items.map((item) => {
        if (item.isCluster) {
          return (
            <SearchMapClusterMarker
              key={String(item.id)}
              cluster={item}
              onSelect={expandCluster}
            />
          );
        }

        const listing = item.listing;
        const idKey = String(listing.id);
        const isSelected =
          selectedListingId != null &&
          idKey === String(selectedListingId);
        const isPriceVisible = isSelected || visiblePriceIds.has(idKey);

        if (!isPriceVisible && !visibleDotIds.has(idKey)) {
          return null;
        }

        return (
          <SearchMapMarker
            key={String(item.id)}
            listing={listing}
            latitude={item.latitude}
            longitude={item.longitude}
            isPriceVisible={isPriceVisible}
            isSeen={seenListingIds.has(listing.id)}
            isSelected={isSelected}
            onSelect={onSelectListing}
          />
        );
      })}
    </>
  );
}

export const SearchMapClusterLayer = memo(SearchMapClusterLayerComponent);
