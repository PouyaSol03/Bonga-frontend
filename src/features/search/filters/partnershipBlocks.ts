import { type FilterBlock } from "./filterTypes";
import { createRangeBlock } from "./fieldBlocks";
import {
  participationTypeOptions,
  partnershipCurrentStatusOptions,
  projectTypeOptions,
} from "../../advertisements/create/data";
import {
  approvedPartnershipLandPositionOptions,
  approvedPartnershipDocumentOptions,
} from "./dailyProjectOptions";
import {
  approvedRentBusinessHeatingBlock,
  approvedRentBusinessFacilitiesBlock,
  approvedExchangeBlock,
} from "./rentalChoiceBlocks";

export function getApprovedProjectPartnershipFilterBlocks(): FilterBlock[] {
  return [
    { kind: "neighborhood" },
    createRangeBlock("landArea", "متراژ زمین", "area", "متر مربع", true),
    createRangeBlock("builderSharePercent", "درصد مشارکت", "percent", "درصد", true),
    {
      icon: "agreement",
      id: "participationType",
      kind: "single",
      options: participationTypeOptions,
      title: "نوع مشارکت",
    },
    {
      icon: "construction",
      id: "currentStatus",
      kind: "single",
      options: partnershipCurrentStatusOptions,
      title: "وضعیت فعلی ملک",
    },
    {
      icon: "orientation",
      id: "landPosition",
      kind: "single",
      options: approvedPartnershipLandPositionOptions,
      title: "موقعیت ورودی",
    },
    {
      icon: "agreement",
      id: "documentType",
      kind: "single",
      options: approvedPartnershipDocumentOptions,
      title: "نوع سند",
    },
    { id: "constructionPermit", kind: "toggle", title: "مجوز ساخت" },
    { kind: "advertiser" },
    { kind: "publicationTime" },
    { kind: "adFlags" },
  ];
}

export function getApprovedProjectPresaleFilterBlocks(): FilterBlock[] {
  return [
    { kind: "neighborhood" },
    createRangeBlock("meterage", "متراژ", "area", "متر مربع", true),
    createRangeBlock("projectTotalFloors", "تعداد کل طبقات", "number", undefined, true),
    createRangeBlock("projectTotalUnits", "تعداد کل واحد ها", "number", undefined, true),
    createRangeBlock("projectPrice", "قیمت متری", "money", "تومان"),
    {
      icon: "projectType",
      id: "projectType",
      kind: "single",
      options: projectTypeOptions,
      title: "نوع پروژه",
    },
    {
      icon: "construction",
      id: "projectStatus",
      kind: "single",
      options: ["در حال ساخت", "آماده تحویل"],
      title: "وضعیت پروژه",
    },
    approvedRentBusinessHeatingBlock(),
    approvedRentBusinessFacilitiesBlock(),
    approvedExchangeBlock(),
    { id: "saleTermsEnabled", kind: "toggle", title: "فروش شرایطی" },
    { kind: "advertiser" },
    { kind: "publicationTime" },
    { kind: "adFlags" },
  ];
}
