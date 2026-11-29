import type { AdCardData } from "../advertisements/components/AdCard";
import { defaultSelectedCity } from "../../shared/lib/selectedCityStorage";

export type SearchFilterChip = {
  id: string;
  label: string;
  isActive?: boolean;
  removable?: boolean;
};

export type SearchMapListingId = number | string;

export type SearchMapListing = {
  id: SearchMapListingId;
  dotId: string;
  title: string;
  priceLabel: string;
  priceValue: string;
  priceUnit?: string;
  latitude: number;
  longitude: number;
  area: string;
  rooms: string;
  year: string;
  locationLabel: string;
  postedAt: string;
  agencyName: string;
  badges?: string[];
  imageSrc?: string;
  images: string[];
  showPriceMarker?: boolean;
  isNew?: boolean;
  imageClassName?: string;
  priceSecondary?: string;
  landArea?: string;
  documentType?: string;
  commercialPosition?: string;
  landPosition?: string;
  floor?: string;
  buildingArea?: string;
  capacity?: string;
  stars?: string;
  rentalPeriod?: string;
  category?: string;
  formCode?: string;
  projectType?: string;
  totalFloors?: string;
  totalUnits?: string;
  builderShare?: string;
  currentStatus?: string;
  adCard?: AdCardData;
};

export type SearchMapDotMarker = {
  id: string;
  listingId: SearchMapListingId;
  latitude: number;
  longitude: number;
};

export type SearchMapCenter = {
  latitude: number;
  longitude: number;
  zoom: number;
};

export type SearchMapBounds = {
  east: number;
  north: number;
  south: number;
  west: number;
};

export type SearchMapTileConfig = {
  minZoom?: number;
  maxZoom?: number;
};

export const searchMapTileConfig: SearchMapTileConfig = {
  minZoom: 4,
  maxZoom: 19,
};

export const searchMapCenter: SearchMapCenter = {
  latitude: defaultSelectedCity.latitude,
  longitude: defaultSelectedCity.longitude,
  zoom: 15,
};
