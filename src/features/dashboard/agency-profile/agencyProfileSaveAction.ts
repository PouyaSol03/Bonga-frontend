import { getApiErrorMessage } from "../../../shared/api/api";
import { toEnglishDigits } from "../../../shared/lib/numberUtils";
import type { useUpdateMyAgencyProfileMutation } from "../../account/api/account.hooks";
import type { NeighborhoodDto } from "../../locations/api/neighborhood.service";
import {
  getNeighborhoodId,
  normalizeOptionalText,
} from "./agencyProfileHelpers";
import type { AgencyProfileMapCenter, AgencyProfileToast, SelectedNeighborhood } from "./types";

export type SaveAgencyProfileParams = {
  aboutUs: string;
  address: string;
  agencyName: string;
  agencyType: number;
  instagram: string;
  isRealEstateManager: boolean;
  logoFile: File | null;
  mapCenter: AgencyProfileMapCenter;
  neighborhoods: NeighborhoodDto[];
  phone1: string;
  phone2: string;
  phone3: string;
  selectedActivityAreas: SelectedNeighborhood[];
  selectedNeighborhood: SelectedNeighborhood | null;
  showToast: (message: string, title?: string, variant?: AgencyProfileToast["variant"]) => void;
  telegram: string;
  updateMutation: ReturnType<typeof useUpdateMyAgencyProfileMutation>;
  whatsapp: string;
  workingHours: string;
};

export async function executeSaveAgencyProfile(params: SaveAgencyProfileParams): Promise<boolean> {
  const {
    aboutUs,
    address,
    agencyName,
    agencyType,
    instagram,
    isRealEstateManager,
    logoFile,
    mapCenter,
    neighborhoods,
    phone1,
    phone2,
    phone3,
    selectedActivityAreas,
    selectedNeighborhood,
    showToast,
    telegram,
    updateMutation,
    whatsapp,
    workingHours,
  } = params;

  if (!isRealEstateManager) {
    showToast("ویرایش مشخصات آژانس فقط برای نقش مدیر آژانس فعال است.", "خطا", "error");
    return false;
  }

  const trimmedAgencyName = agencyName.trim();
  const selectedActivityAreaIds = selectedActivityAreas.map((area) => area.id).filter(Boolean);

  const trimmedWhatsapp = toEnglishDigits(whatsapp.trim()).replace(/[\s()-]/g, "");
  const trimmedTelegram = telegram.trim();
  const trimmedInstagram = instagram.trim();

  const validateSocialError = (): string | null => {
    if (trimmedWhatsapp && !/^\+?\d{10,15}$/.test(trimmedWhatsapp)) {
      return "شماره واتساپ معتبر نیست (فقط شماره تلفن وارد کنید).";
    }
    if (trimmedTelegram) {
      if (trimmedTelegram.startsWith("@")) {
        return "آیدی تلگرام را بدون @ وارد کنید.";
      }
      if (!/^[a-zA-Z0-9_]{4,32}$/.test(trimmedTelegram)) {
        return "آیدی تلگرام معتبر نیست (فقط حروف انگلیسی، اعداد و _ بدون @).";
      }
    }
    if (trimmedInstagram) {
      if (trimmedInstagram.startsWith("@")) {
        return "آیدی اینستاگرام را بدون @ وارد کنید.";
      }
      if (!/^(?!\.)(?!.*\.$)(?!.*\.\.)[a-zA-Z0-9._]{1,30}$/.test(trimmedInstagram)) {
        return "آیدی اینستاگرام معتبر نیست (بدون @).";
      }
    }
    return null;
  };

  const validationError = !trimmedAgencyName
    ? "نام آژانس الزامی است."
    : selectedActivityAreaIds.length === 0
      ? "انتخاب محدوده فعالیت الزامی است."
      : validateSocialError();

  if (validationError) {
    showToast(validationError, "خطا", "error");
    return false;
  }

  const validNeighborhoodIds = new Set(neighborhoods.map((n) => getNeighborhoodId(n)));
  if (selectedNeighborhood?.id && !validNeighborhoodIds.has(selectedNeighborhood.id)) {
    showToast("محله انتخاب‌شده معتبر نیست.", "خطا", "error");
    return false;
  }

  const invalidArea = selectedActivityAreas.find((area) => !validNeighborhoodIds.has(area.id));
  if (invalidArea) {
    showToast(`محدوده فعالیت "${invalidArea.name}" معتبر نیست.`, "خطا", "error");
    return false;
  }

  const neighborhoodIds = Array.from(
    new Set([
      ...(selectedNeighborhood?.id ? [selectedNeighborhood.id] : []),
      ...selectedActivityAreaIds,
    ]),
  );

  try {
    await updateMutation.mutateAsync({
      about_us: normalizeOptionalText(aboutUs),
      address: normalizeOptionalText(address),
      agency_type: agencyType,
      lat: mapCenter.lat,
      lng: mapCenter.lng,
      logo: logoFile,
      name: trimmedAgencyName,
      neighborhood_id: selectedNeighborhood?.id ?? null,
      neighborhood_ids: neighborhoodIds,
      phone1: normalizeOptionalText(phone1),
      phone2: normalizeOptionalText(phone2),
      phone3: normalizeOptionalText(phone3),
      telegram: normalizeOptionalText(telegram),
      whatsapp: normalizeOptionalText(whatsapp),
      instagram: normalizeOptionalText(instagram),
      working_hours: normalizeOptionalText(workingHours),
    });
    showToast("اطلاعات آژانس ذخیره شد.");
    return true;
  } catch (error) {
    showToast(getApiErrorMessage(error, "ذخیره اطلاعات آژانس با خطا مواجه شد."), "خطا", "error");
    return false;
  }
}
