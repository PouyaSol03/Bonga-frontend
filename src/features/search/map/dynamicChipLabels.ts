import { toPersianDigits } from "../../../shared/lib/numberUtils";
import { getListingFromFormCode } from "../filters/categories";
import { fromOwnerTypeParam } from "../filters/commonOptions";
import { filterFieldParamMap } from "../filters/fieldParams";
import { getFilterBlocks } from "../filters/filterBlocks";

const MONEY_PARAM_KEYS = new Set([
  "price",
  "mortgage_price",
  "rent_price",
  "daily_price",
  "normal_daily_price",
  "weekend_daily_price",
  "special_daily_price",
  "extra_person_price",
  "evacuation_guarantee",
  "min_meter_price",
  "max_meter_price",
  "loan_amount",
  "loan_installment",
]);

const FALLBACK_PARAM_LABELS: Record<string, string> = {
  owner_type: "آگهی دهنده",
  published_at: "زمان انتشار آگهی",
  exchange_with: "معاوضه با",
  daily_price: "اجاره روزانه",
  land_area: "متراژ زمین",
  building_area: "زیربنا",
  total_floors: "تعداد طبقات",
  units_per_floor: "تعداد واحد در طبقه",
  unit_type: "نوع واحد",
  unit_position: "موقعیت واحد",
  unit_layout: "تیپ واحد",
  document_type: "نوع سند",
  land_use: "کاربری",
  suitable_for: "مناسب برای",
  occupancy_status: "وضعیت سکونت",
  pet_policy: "نگهداری حیوان خانگی",
  ready_delivery_date: "تاریخ تحویل",
  min_contract_months: "حداقل مدت قرارداد",
  rent_conversion_policy: "قابلیت تبدیل",
  kitchen_type: "نوع آشپزخانه",
  renovated: "بازسازی شده",
  furnished: "مبله",
  land_position: "موقعیت ملک",
  building_type: "نوع ساختمان",
  villa_type: "نوع ویلا",
  commercial_position: "موقعیت تجاری",
  ownership_status: "نوع مالکیت",
  accommodation_type: "نوع اقامتگاه",
  hotel_stars: "ستاره هتل",
  office_position: "موقعیت اداری",
  office_document_type: "سند اداری",
  has_document: "سند دارد",
  management_room: "اتاق مدیریت",
  conference_room: "اتاق کنفرانس",
  reception_hall: "سالن پذیرش",
  signboard: "تابلو خور",
  kitchen: "آشپزخانه",
  separate_entrance: "ورودی مجزا",
  facade_material: "جنس نما",
  floor_material: "جنس کف",
  cabinet_material: "جنس کابینت",
  current_status: "وضعیت فعلی",
  industrial_property_type: "نوع ملک صنعتی",
  access_type: "نوع دسترسی",
  density: "تراکم",
  land_width: "عرض ملک",
  street_width: "عرض گذر",
  build_permit: "مجوز ساخت",
  commercial_permit: "مجوز تجاری",
  height: "ارتفاع",
  opening_count: "تعداد دهنه",
  space_type: "نوع فضا",
  standard_capacity: "ظرفیت استاندارد",
  single_room_count: "اتاق یک تخته",
  double_room_count: "اتاق دو تخته",
  suite_count: "تعداد سوئیت",
  extra_people_capacity: "ظرفیت نفرات اضافه",
  rental_period: "دوره اجاره",
  view_type: "نوع منظره",
  check_in_time: "ساعت ورود",
  check_out_time: "ساعت خروج",
  min_stay_days: "حداقل اقامت",
  evacuation_guarantee: "تضمین تخلیه",
  normal_daily_price: "اجاره روزهای عادی",
  weekend_daily_price: "اجاره آخر هفته",
  special_daily_price: "اجاره ایام خاص",
  extra_person_price: "هزینه نفر اضافه",
  heating_cooling: "سرمایش و گرمایش",
  facilities: "امکانات",
  project_type: "نوع پروژه",
  project_status: "وضعیت پروژه",
  delivery_date: "تاریخ تحویل",
  project_total_floors: "تعداد طبقات پروژه",
  project_total_units: "تعداد کل واحدها",
  sale_terms_percent: "درصد پیش‌پرداخت",
  sale_terms_installment_months: "مدت اقساط",
  installment_sale: "فروش اقساطی",
  builder_share: "درصد سهم سازنده",
  partnership_type: "نوع مشارکت",
  min_meter_price: "حداقل قیمت متری",
  max_meter_price: "حداکثر قیمت متری",
};

function getFormCodeParamTitles(formCode?: string): Record<string, string> {
  if (!formCode) return {};
  const listing = getListingFromFormCode(formCode);
  if (!listing) return {};

  const titles: Record<string, string> = {};
  const blocks = getFilterBlocks(listing.transaction, listing.category);

  for (const block of blocks) {
    if (block.kind === "range-group") {
      for (const item of block.blocks) {
        const key = filterFieldParamMap[item.id];
        if (key && item.title) titles[key] = item.title;
      }
      continue;
    }

    if ("id" in block && "title" in block && block.title) {
      const key =
        block.id === "exchangeWith" ? "exchange_with" : filterFieldParamMap[block.id];
      if (key) titles[key] = block.title;
    }
  }

  return titles;
}

export function isMoneyParamKey(paramKey: string) {
  return MONEY_PARAM_KEYS.has(paramKey);
}

export function getDynamicParamTitle(paramKey: string, formCode?: string) {
  const formTitles = getFormCodeParamTitles(formCode);
  return formTitles[paramKey] ?? FALLBACK_PARAM_LABELS[paramKey] ?? paramKey;
}

export function formatDynamicParamValue(paramKey: string, rawValue: string) {
  if (paramKey === "owner_type") {
    return fromOwnerTypeParam(rawValue) ?? rawValue;
  }

  return toPersianDigits(rawValue.replace(/_/g, "، "));
}
