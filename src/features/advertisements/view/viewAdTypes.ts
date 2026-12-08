import type { DetailInfoItem } from "./details/detailCore";

export type IconName =
  | "add"
  | "addToList"
  | "album"
  | "apartment"
  | "area"
  | "attachment"
  | "arrowLeft"
  | "arrowDown"
  | "arrowUp"
  | "back"
  | "bed"
  | "bookmark"
  | "building"
  | "cabinet"
  | "calendar"
  | "ceramic"
  | "chat"
  | "checklist"
  | "cooler"
  | "document"
  | "elevator"
  | "exchange"
  | "floor"
  | "info"
  | "informationDiamond"
  | "loan"
  | "location"
  | "money"
  | "more"
  | "navigation"
  | "note"
  | "parking"
  | "payment"
  | "profile"
  | "radiator"
  | "ranking"
  | "ruler"
  | "share"
  | "star"
  | "terrace"
  | "tooman"
  | "underfloorHeating"
  | "video"
  | "warehouse"
  | "waterCooler"
  | "waterHeater"
  | "yard"
  | "agreement"
  | "houseDimensions"
  | "suitable"
  | "typeBuilding"
  | "city02"
  | "temperature"
  | "year"
  | "settings"
  | "construction"
  | "coinBag"
  | "calendarDay";

export type DetailItem = {
  icon: IconName;
  label: string;
  value: string;
  tone?: "neutral" | "danger";
  inlineNote?: string;
  statusBadge?: string;
  featureIconLabel?: string;
  hideFallbackIcon?: boolean;
  iconSrc?: string | null;
  fullWidth?: boolean;
};

type PropertyInfoRow = DetailItem;

type ActionRow = {
  icon: IconName;
  label: string;
};

type EquipmentSection = {
  icon: IconName;
  items: DetailItem[];
  title: string;
};

export type ViewAdDailyHotelRoom = {
  id: string;
  label: string;
  guestCount: string;
  extraGuestCount: string;
  mealPlan: string;
  normalPrice: string;
  weekendPrice: string;
  specialPrice: string;
};

export type ViewAdProjectDetailVariant = {
  id: string;
  meterageTitle: string;
  floors: string[];
  roomLabel: string;
  positions: string[];
};

export type ViewAdDetails = {
  adCode: string;
  agency: string;
  agencyLocation: string;
  age: string;
  categoryNeighborhood: string;
  description: string;
  formCode: string;
  headline: string;
  locationTitle: string;
  pricePerMeter: string;
  pricePrimaryLabel: string;
  priceSecondaryLabel: string;
  rentConversionPolicy?: string;
  rentMortgagePriceRaw?: number;
  rentMonthlyPriceRaw?: number;
  rentConversionMortgagePriceRaw?: number;
  rentConvertible?: boolean;
  hotelStars?: number;
  normalDailyPrice?: string;
  weekendDailyPrice?: string;
  specialDailyPrice?: string;
  extraPersonPrice?: string;
  status: string;
  title: string;
  totalPrice: string;
  imagesNotBelongToAd?: boolean;
  isSpecial?: boolean;
  isLadder?: boolean;
  dailyHotelRooms?: ViewAdDailyHotelRoom[];
  projectDetails?: ViewAdProjectDetailVariant[];
  features: DetailItem[];
  equipmentSections: EquipmentSection[];
  propertyInfoBadges?: DetailInfoItem[];
  propertyInfoPreview: DetailItem[];
  propertyInfoRows: PropertyInfoRow[];
  rows: ActionRow[];
};
