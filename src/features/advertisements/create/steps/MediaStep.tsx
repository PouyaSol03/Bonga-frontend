import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { getActiveAuthRole, getStoredAuthSession } from "../../../../shared/auth/auth-storage";
import { getActiveV2Role, getApiAssetUrl } from "../../../../shared/api/api";
import { useMyAgencyProfileQuery, useMyProfileQuery } from "../../../account/api/account.hooks";
import { useAgencyConsultantsQuery } from "../../../agencies/api/agency.hooks";
import type { NewAdFieldErrorKey, NewAdFieldErrors, NewAdFormValues } from "../types";
import { AdInformationFields } from "../components/AdInformationFields";
import { Footer, InputBox, Section, Toggle } from "../components/NewAdControls";
import { useNewAdDesktopLayout } from "../NewAdLayoutContext";
import { getParams } from "../utils";
import { PhotoUploader, VideoUploader } from "../components/MediaUploaders";
import { Typography } from "../../../../shared/ui/Typography";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <Typography
      as="p"
      variant="body"
      size="small"
      weight="regular"
      className="text-error m-0 mt-2 px-4 text-right text-xs leading-5 font-normal"
      data-field-error="true"
    >
      {message}
    </Typography>
  );
}

export function MediaStep({
  errors = {},
  isAssigned = false,
  isEditMode = false,
  label,
  onBack,
  onChangePublisher,
  onClearError,
  onSubmit,
  submitDisabled = false,
}: {
  errors?: NewAdFieldErrors;
  forceFullEditFields?: boolean;
  isAssigned?: boolean;
  isEditMode?: boolean;
  label: string;
  onBack: () => void;
  onChangePublisher?: () => void;
  onClearError?: (key: NewAdFieldErrorKey) => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
}) {
  const desktop = useNewAdDesktopLayout();
  const { formState, setValue, watch } = useFormContext<NewAdFormValues>();
  const values = watch();
  const routeParams = getParams();
  const publisherType = routeParams.publisherType?.toLowerCase() ?? "";
  const transactionLabelMap: Record<string, string> = {
    sale: "فروش",
    rent: "اجاره",
    project: "پروژه",
  };
  const transactionPrefix = transactionLabelMap[routeParams.transaction];
  const titlePrefixLabel =
    transactionPrefix && label && !label.startsWith(transactionPrefix)
      ? `${transactionPrefix}، ${label}`
      : label;
  const session = getStoredAuthSession();
  const activeRole = getActiveAuthRole(session);
  const activeV2Role = getActiveV2Role();
  const managerPermissions =
    session?.contextPermissions?.real_estate_consultant ?? session?.managerPermissions;
  const hasAdManagementPermission = Boolean(
    managerPermissions?.manage_advertises ?? managerPermissions?.ad_management,
  );
  const hasConsultantManagementPermission = Boolean(managerPermissions?.manage_consultants);
  const isAgencyConsultantManager =
    (activeRole === "real_estate_consultant" || activeV2Role === "agency-consultant") &&
    hasAdManagementPermission &&
    hasConsultantManagementPermission;

  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const isCrmSource = searchParams?.get("editSource") === "crm";
  const crmTargetOwnerType =
    values.targetOwnerType || (searchParams?.get("targetOwnerType") as "user" | "agency" | null);
  const isCrmAgency =
    isCrmSource && (crmTargetOwnerType === "agency" || Boolean(values.agencyId));
  const isCrmUser = isCrmSource && (crmTargetOwnerType === "user" || !crmTargetOwnerType);
  const targetOwnerPhone =
    values.phoneNumber || searchParams?.get("targetOwnerPhone")?.trim() || "";
  const targetOwnerAuthParam = searchParams?.get("targetOwnerAuthorized");
  const isTargetUserAuthorized =
    values.targetOwnerAuthorized !== undefined
      ? values.targetOwnerAuthorized
      : targetOwnerAuthParam !== null
        ? targetOwnerAuthParam === "true"
        : false;
  const isChatDisabled = isCrmUser && !isTargetUserAuthorized;

  const isProfessionalPublisher =
    isCrmAgency ||
    publisherType === "agency" ||
    publisherType === "agent" ||
    activeRole === "real_estate_manager" ||
    activeRole === "independent_consultant" ||
    activeRole === "real_estate_consultant";
  const isAgencyPublisher =
    isCrmAgency || publisherType === "agency" || activeRole === "real_estate_manager";
  const { data: profile } = useMyProfileQuery();
  const { data: agencyProfile } = useMyAgencyProfileQuery({
    enabled:
      isAgencyPublisher || activeRole === "real_estate_consultant" || isAgencyConsultantManager,
  });
  const { data: consultantsPage } = useAgencyConsultantsQuery({
    enabled: (isAgencyPublisher || isAgencyConsultantManager) && Boolean(values.consultantId),
    page: 1,
    perPage: 100,
  });
  const allowAssignmentChoice = !isCrmSource && activeRole === "user";
  const storedMobile = session?.mobile?.trim() ?? "";
  const meShowMobile = profile?.mobile?.trim() || profile?.phone?.trim() || "";
  const profileMobile = profile?.mobile?.trim() || storedMobile;
  const profileFullName = [profile?.name, profile?.family]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");
  const selectedConsultant = values.consultantId
    ? consultantsPage?.data.find(
        (consultant) =>
          String(consultant.agentId) === String(values.consultantId) ||
          String(consultant.userId) === String(values.consultantId),
      )
    : undefined;
  const isIndependent = activeRole === "independent_consultant";
  const isAgencyConsultant =
    Boolean(values.consultantId) || activeRole === "real_estate_consultant";
  const agencyPublisherIsConsultant = !isCrmAgency && (isIndependent || isAgencyConsultant);

  const isIndependentUser = activeRole === "independent_consultant";
  const isAgencyConsultantUser =
    activeRole === "real_estate_consultant" ||
    publisherType === "agent" ||
    publisherType === "consultant";
  const canChangePublisher =
    !isCrmSource &&
    ((!isIndependentUser && !isAgencyConsultantUser && isAgencyPublisher) ||
      isAgencyConsultantManager);

  const crmAgencyName =
    values.publisherName?.trim() ||
    searchParams?.get("agencyName")?.trim() ||
    searchParams?.get("targetOwnerName")?.trim();

  const agencyPublisherName = isCrmAgency
    ? crmAgencyName || "آژانس املاک"
    : agencyPublisherIsConsultant
      ? selectedConsultant?.name?.trim() ||
        (profileFullName ? profileFullName : undefined) ||
        values.publisherName?.trim() ||
        "مشاور"
      : agencyProfile?.name?.trim() || values.publisherName?.trim() || "آژانس";

  const agencyPublisherLogoUrl = isCrmAgency
    ? ""
    : getApiAssetUrl(
        agencyPublisherIsConsultant
          ? selectedConsultant?.avatar?.trim() || profile?.avatar?.trim() || ""
          : agencyProfile?.logo?.trim() || agencyProfile?.img?.trim() || "",
      );

  const agencyPublisherSubtitle = isCrmAgency
    ? "آژانس املاک"
    : isIndependent
      ? "مشاور مستقل"
      : isAgencyConsultant
        ? "مشاور آژانس"
        : "آژانس";
  const isAgencyFlow = !isCrmSource && values.registrantType === "agency";

  const setField = <T extends keyof NewAdFormValues>(key: T, value: NewAdFormValues[T]) => {
    setValue(key as never, value as never, { shouldDirty: true });
    onClearError?.(key);

    if (key === "chatEnabled" || key === "phoneEnabled") {
      onClearError?.("contactMethods");
    }
  };

  useEffect(() => {
    if (isChatDisabled && values.chatEnabled) {
      setValue("chatEnabled", false, { shouldDirty: false });
    }
  }, [isChatDisabled, setValue, values.chatEnabled]);

  useEffect(() => {
    if (isCrmUser && targetOwnerPhone && !values.phoneNumber) {
      setValue("phoneNumber", targetOwnerPhone, { shouldDirty: true });
    }
  }, [isCrmUser, setValue, targetOwnerPhone, values.phoneNumber]);

  useEffect(() => {
    if (
      isCrmSource ||
      isProfessionalPublisher ||
      allowAssignmentChoice ||
      values.registrantType === "personal"
    ) {
      return;
    }
    setValue("registrantType", "personal", { shouldDirty: false });
    setValue("agencyId", "", { shouldDirty: false });
    setValue("publisherName", "", { shouldDirty: false });
  }, [allowAssignmentChoice, isCrmSource, isProfessionalPublisher, setValue, values.registrantType]);

  const isOwnerFullNameDirty = Boolean(formState.dirtyFields.ownerFullName);
  const isAgencyContactInitialized = values.agencyContactInitialized === true;

  useEffect(() => {
    if (!isAgencyFlow || isAgencyContactInitialized) return;
    setValue("agencyContactInitialized", true, { shouldDirty: false });

    if (!values.chatEnabled) {
      setValue("chatEnabled", true, { shouldDirty: false });
    }
    if (!values.phoneEnabled) {
      setValue("phoneEnabled", true, { shouldDirty: false });
    }
    if (!values.phoneNumber && profileMobile) {
      setValue("phoneNumber", profileMobile, { shouldDirty: false });
    }
    if (!isEditMode && !isOwnerFullNameDirty && !values.ownerFullName && profileFullName) {
      setValue("ownerFullName", profileFullName, { shouldDirty: false });
    }
  }, [
    isAgencyContactInitialized,
    isAgencyFlow,
    isEditMode,
    isOwnerFullNameDirty,
    profileFullName,
    profileMobile,
    setValue,
    values.chatEnabled,
    values.ownerFullName,
    values.phoneEnabled,
    values.phoneNumber,
  ]);

  const selectPersonal = () => {
    setField("registrantType", "personal");
    setField("publisherName", "");
    setField("agencyId", "");
    setField("chatEnabled", isCrmSource ? false : true);
    setField("phoneEnabled", true);
    const userMobile = isCrmUser ? (targetOwnerPhone || values.phoneNumber) : profileMobile;
    if (userMobile && !values.phoneNumber) {
      setField("phoneNumber", userMobile);
    }
  };

  const selectAgency = () => {
    setField("registrantType", "agency");
    setField("publisherName", "");
    setField("agencyId", "");
    setField("chatEnabled", true);
    setField("phoneEnabled", true);

    if (profileMobile) setField("phoneNumber", profileMobile);
    if (!isEditMode && !isOwnerFullNameDirty && !values.ownerFullName && profileFullName) {
      setField("ownerFullName", profileFullName);
    }
  };

  const isAssigningToAgency =
    !isCrmSource &&
    !isEditMode &&
    allowAssignmentChoice &&
    values.registrantType === "agency" &&
    !values.agencyId;

  const primaryLabel = submitDisabled
    ? isAssigningToAgency
      ? "در حال آماده‌سازی..."
      : "در حال ثبت..."
    : isAssigningToAgency
      ? "انتخاب آژانس"
      : "ثبت اطلاعات";

  const isPersonalFlow = values.registrantType === "personal";
  const hasContactMethod = Boolean(values.chatEnabled || values.phoneEnabled);
  const isButtonDisabled =
    submitDisabled || (isPersonalFlow && !isAgencyPublisher && !hasContactMethod);

  return (
    <>
      <main
        className={
          desktop
            ? "bg-surface-container min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-6 py-5 [&>section]:mx-auto [&>section]:mb-5 [&>section]:max-w-[1120px]"
            : "bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-3"
        }
        dir="rtl"
      >
        <Section icon="image.svg" title="عکس آگهی" warning>
          <div data-field-key="photos">
            <PhotoUploader onChange={() => onClearError?.("photos")} />
            <FieldError message={errors.photos} />
          </div>
          <div>
            <Toggle
              checked={values.images_not_belong_to_ad}
              label={
                values.images_not_belong_to_ad
                  ? "عکس‌ها متعلق به این آگهی نیست"
                  : "عکس‌ها متعلق به این آگهی هست"
              }
              onChange={(checked) => setField("images_not_belong_to_ad", checked)}
            />
          </div>
          <div>
            <Toggle
              checked={values.hasVideo}
              label="فیلم"
              onChange={(checked) => {
                setField("hasVideo", checked);
                onClearError?.("video");
                if (!checked) setField("video", null);
              }}
            />
          </div>
          {values.hasVideo ? (
            <div data-field-key="video">
              <VideoUploader onChange={() => onClearError?.("video")} />
            </div>
          ) : null}
          <FieldError message={values.hasVideo ? errors.video : undefined} />
          <div>
            <Toggle
              checked={values.hasVirtualTour}
              label="تور مجازی"
              onChange={(checked) => {
                setField("hasVirtualTour", checked);
                onClearError?.("virtualTourLink");
                if (!checked) setField("virtualTourLink", "");
              }}
            />
          </div>
          {values.hasVirtualTour ? (
            <div data-field-key="virtualTourLink" className="mt-3">
              <InputBox
                error={errors.virtualTourLink}
                floatingLabel="لینک تور مجازی"
                onChange={(value) => setField("virtualTourLink", value)}
                placeholder="لینک تور مجازی را وارد کنید"
                value={values.virtualTourLink}
              />
            </div>
          ) : null}
        </Section>

        <Section icon="info.svg" title="اطلاعات آگهی" warning>
          <AdInformationFields
            agencyPublisherIsConsultant={agencyPublisherIsConsultant}
            agencyPublisherLogoUrl={agencyPublisherLogoUrl}
            agencyPublisherName={agencyPublisherName}
            agencyPublisherSubtitle={agencyPublisherSubtitle}
            allowAssignmentChoice={allowAssignmentChoice}
            canChangePublisher={canChangePublisher}
            errors={errors}
            isAssigned={isAssigned}
            isCrmSource={isCrmSource}
            isProfessionalPublisher={isProfessionalPublisher}
            isTargetUserAuthorized={isTargetUserAuthorized}
            label={titlePrefixLabel}
            mobile={isCrmUser ? (targetOwnerPhone || values.phoneNumber) : (profileMobile || values.phoneNumber)}
            onChangePublisher={canChangePublisher ? onChangePublisher : undefined}
            onSelectAgency={selectAgency}
            onSelectPersonal={selectPersonal}
            onSetField={setField}
            profileMobile={isCrmUser ? (targetOwnerPhone || values.phoneNumber) : meShowMobile}
            publisherType={publisherType}
            values={values}
          />
        </Section>
      </main>

      <Footer
        disabled={isButtonDisabled}
        onBack={onBack}
        onPrimary={onSubmit}
        primary={primaryLabel}
      />
    </>
  );
}
