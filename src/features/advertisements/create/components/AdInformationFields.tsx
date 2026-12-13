import type { NewAdFieldErrors, NewAdFormValues } from "../types";
import { InputBox } from "./NewAdControls";
import { CheckRow, RadioCard } from "./MediaControls";
import LinearArrowLeft1 from "../../../../shared/icons/LinearArrowLeft1";
import LinearBuilding2 from "../../../../shared/icons/LinearBuilding2";
import LinearInfoCircle from "../../../../shared/icons/LinearInfoCircle";
import LinearUserSolid from "../../../../shared/icons/LinearUserSolid";
import TonalTelegram from "../../../../shared/icons/TonalTelegram";
import TonalWhatsapp from "../../../../shared/icons/TonalWhatsapp";
import { Button } from "../../../../shared/ui/Button";
import { Typography } from "../../../../shared/ui/Typography";
import { TextField } from "../../../../shared/ui/TextField";
import { AgencyOwnerContactFields } from "./AgencyOwnerContactFields";

type SetNewAdField = <T extends keyof NewAdFormValues>(key: T, value: NewAdFormValues[T]) => void;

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

function SectionHeading({ required = false, title }: { required?: boolean; title: string }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <Typography variant="label" size="large" className="text-on-surface">
        {title}{" "}
        {required ? (
          <Typography
            as="span"
            variant="body"
            size="medium"
            weight="regular"
            className="text-error"
          >
            *
          </Typography>
        ) : null}
      </Typography>
      <LinearInfoCircle className="text-on-surface-variant h-6 w-6" />
    </div>
  );
}

function RegistrantTypeFields({
  error,
  onSelectAgency,
  onSelectPersonal,
  registrantType,
}: {
  error?: string;
  onSelectAgency: () => void;
  onSelectPersonal: () => void;
  registrantType: NewAdFormValues["registrantType"];
}) {
  return (
    <div>
      <div className="text-on-surface mb-3 text-right text-base leading-7 font-medium">
        ثبت کننده آگهی{" "}
        <Typography as="span" variant="body" size="medium" weight="regular" className="text-error">
          *
        </Typography>
      </div>

      <div className="space-y-3">
        <RadioCard
          checked={registrantType === "personal"}
          description={
            "با فعال بودن این گزینه، می‌توانید آگهی خود را به صورت شخصی ثبت نمایید.\nبعد از ثبت اطلاعات به صفحه وضعیت آگهی می‌روید."
          }
          label="شخصی"
          onClick={onSelectPersonal}
        />

        <RadioCard
          badge="رایگان"
          checked={registrantType === "agency"}
          description={
            "با فعال بودن این گزینه، می‌توانید آگهی خود را به آژانس املاکی مورد نظر خود بسپارید.\nبعد از ثبت اطلاعات به صفحه انتخاب آژانس املاک هدایت می‌شوید."
          }
          label="آژانس"
          onClick={onSelectAgency}
        />
      </div>

      <FieldError message={error} />
    </div>
  );
}

function PersonalContactFields({
  chatDisabledNotice,
  chatEnabled,
  contactError,
  isChatDisabled = false,
  mobile,
  onSetField,
  phoneEnabled,
}: {
  chatDisabledNotice?: string;
  chatEnabled: boolean;
  contactError?: string;
  isChatDisabled?: boolean;
  mobile: string;
  onSetField: SetNewAdField;
  phoneEnabled: boolean;
}) {
  return (
    <div data-field-key="contactMethods" className="border-outline border-t border-dashed pt-5">
      <SectionHeading required title="روش‌های ارتباطی" />

      <CheckRow
        checked={!isChatDisabled && chatEnabled}
        disabled={isChatDisabled}
        label={
          <span className="flex flex-wrap items-center gap-2">
            <span>چت با کاربران</span>
            {chatDisabledNotice ? (
              <span className="text-xs font-normal text-[#cc3342]">
                {chatDisabledNotice}
              </span>
            ) : null}
          </span>
        }
        onChange={(checked) => {
          if (!isChatDisabled) {
            onSetField("chatEnabled", checked);
          }
        }}
      />
      <CheckRow
        checked={phoneEnabled}
        label={mobile ? `شماره تماس (${mobile})` : "شماره تماس"}
        onChange={(checked) => {
          onSetField("phoneEnabled", checked);
          onSetField("phoneNumber", checked ? mobile : "");
        }}
      />

      <FieldError message={contactError} />
    </div>
  );
}

function AgencyContactFields({
  errors,
  mobile,
  onSetField,
  ownerExactAddress,
  ownerFullName,
}: {
  errors: NewAdFieldErrors;
  mobile: string;
  onSetField: SetNewAdField;
  ownerExactAddress: string;
  ownerFullName: string;
}) {
  return (
    <div className="border-outline border-t pt-5">
      <SectionHeading title="روش‌های ارتباطی" />

      <div className="text-on-surface-variant-low space-y-1 text-right text-sm leading-6 font-normal">
        <Typography as="p" variant="body" size="medium" weight="regular" className="m-0">
          شما با شماره{" "}
          <Typography
            as="span"
            variant="label"
            size="medium"
            weight="medium"
            className="text-tertiary font-medium [direction:ltr]"
            dir="ltr"
          >
            {mobile || "شماره ثبت‌شده شما"}
          </Typography>{" "}
          وارد شده‌اید.
        </Typography>
        <Typography as="p" variant="body" size="medium" weight="regular" className="m-0">
          شماره تماس با چت آگهی هر دو فعال بوده و آژانس از این طریق با شما در ارتباط می‌باشد.
        </Typography>
        <Typography as="p" variant="body" size="medium" weight="regular" className="m-0">
          محتوای نام و نام خانوادگی و آدرس دقیق منزل توسط آژانس محفوظ است.
        </Typography>
        <Typography as="p" variant="body" size="medium" weight="regular" className="m-0">
          در صورت تمایل می‌توانید لینک شبکه‌های اجتماعی خود را جهت تعامل بیشتر وارد کنید.
        </Typography>
      </div>

      <div className="mt-5 space-y-4">
        <div data-field-key="ownerFullName">
          <div className="text-on-surface mb-3 text-right text-base leading-7 font-semibold">
            نام و نام خانوادگی مالک (اختیاری)
          </div>
          <InputBox
            error={errors.ownerFullName}
            floatingLabel="نام و نام خانوادگی مالک (اختیاری)"
            onChange={(value) => onSetField("ownerFullName", value)}
            placeholder="نام و نام خانوادگی خودتان را وارد کنید"
            value={ownerFullName}
          />
        </div>

        <div data-field-key="ownerExactAddress">
          <div className="text-on-surface mb-3 text-right text-base leading-7 font-semibold">
            آدرس دقیق ملک (اختیاری)
          </div>
          <InputBox
            error={errors.ownerExactAddress}
            floatingLabel="آدرس دقیق ملک (اختیاری)"
            onChange={(value) => onSetField("ownerExactAddress", value)}
            placeholder="مثال: بلوار هاشمیه، هاشمیه ۲۰، پلاک ۲۰، طبقه ۲"
            value={ownerExactAddress}
          />
        </div>
      </div>
    </div>
  );
}

function AgencyPublisherFields({
  canChangePublisher = true,
  isConsultant = false,
  logoUrl,
  name,
  onChangePublisher,
  subtitle = "مالک",
}: {
  canChangePublisher?: boolean;
  isConsultant?: boolean;
  logoUrl?: string;
  name: string;
  onChangePublisher?: () => void;
  subtitle?: string;
}) {
  return (
    <div>
      <Typography
        as="p"
        variant="body"
        size="large"
        weight="medium"
        className="text-on-surface-variant m-0 mb-3 text-right"
      >
        منتشرکننده آگهی
      </Typography>

      <div className="bg-surface-container flex min-h-[84px] items-center gap-3 rounded-[16px] px-4 py-3 [direction:rtl]">
        <div
          className={`bg-surface text-on-surface-variant grid h-14 w-14 shrink-0 place-items-center overflow-hidden ${isConsultant ? "rounded-full" : "rounded-xl"}`}
        >
          {logoUrl ? (
            <img alt="" className="h-full w-full object-cover" src={logoUrl} />
          ) : isConsultant ? (
            <LinearUserSolid aria-hidden="true" className="h-7 w-7" />
          ) : (
            <LinearBuilding2 aria-hidden="true" className="h-7 w-7" />
          )}
        </div>

        <div className="min-w-0 flex-1 text-right">
          <Typography
            as="p"
            variant="body"
            size="large"
            weight="medium"
            className="text-on-surface m-0 truncate"
          >
            {name || "آژانس"}
          </Typography>
          <Typography
            as="p"
            variant="body"
            size="medium"
            weight="regular"
            className="text-on-surface-variant m-0 mt-1"
          >
            {subtitle}
          </Typography>
        </div>
      </div>

      {canChangePublisher && onChangePublisher ? (
        <Button
          className="mt-4 w-full"
          fullWidth
          onClick={onChangePublisher}
          size="medium"
          trailingIcon={<LinearArrowLeft1 aria-hidden="true" className="h-5 w-5" />}
          type="button"
          variant="secondary"
        >
          تغییر منتشر کننده
        </Button>
      ) : null}
    </div>
  );
}

function SocialFields({
  onSetField,
  telegram,
  whatsapp,
}: {
  onSetField: SetNewAdField;
  telegram: string;
  whatsapp: string;
}) {
  return (
    <div>
      <div className="text-on-surface mb-3 text-right text-base leading-7 font-semibold">
        شبکه‌های اجتماعی
      </div>
      <div className="space-y-3">
        <TextField
          label="آیدی تلگرام"
          onChange={(event) =>
            onSetField("telegram", event.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32))
          }
          placeholder="آیدی تلگرام خود را بدون @ وارد کنید"
          trailingSlot={<TonalTelegram className="text-on-surface-variant-low h-6 w-6" />}
          value={telegram}
        />
        <TextField
          inputMode="numeric"
          label="شماره واتساپ"
          onChange={(event) =>
            onSetField("whatsapp", event.target.value.replace(/[^\d۰-۹٠-٩]/g, "").slice(0, 10))
          }
          placeholder="شماره واتساپ خود را بدون صفر وارد کنید"
          trailingSlot={<TonalWhatsapp className="text-on-surface-variant-low h-6 w-6" />}
          value={whatsapp}
        />
      </div>
    </div>
  );
}

export function AdInformationFields({
  agencyPublisherIsConsultant,
  agencyPublisherLogoUrl,
  agencyPublisherName,
  agencyPublisherSubtitle,
  canChangePublisher = true,
  errors,
  isCrmSource = false,
  isTargetUserAuthorized = true,
  label,
  mobile,
  profileMobile,
  onChangePublisher,
  onSelectAgency,
  onSelectPersonal,
  onSetField,
  publisherType,
  values,
  allowAssignmentChoice = true,
  isAssigned = false,
  isProfessionalPublisher,
}: {
  agencyPublisherIsConsultant?: boolean;
  agencyPublisherLogoUrl?: string;
  agencyPublisherName?: string;
  agencyPublisherSubtitle?: string;
  canChangePublisher?: boolean;
  errors: NewAdFieldErrors;
  isAssigned?: boolean;
  isCrmSource?: boolean;
  isProfessionalPublisher?: boolean;
  isTargetUserAuthorized?: boolean;
  label: string;
  mobile: string;
  profileMobile: string;
  onChangePublisher?: () => void;
  onSelectAgency: () => void;
  onSelectPersonal: () => void;
  onSetField: SetNewAdField;
  publisherType?: string;
  values: NewAdFormValues;
  allowAssignmentChoice?: boolean;
}) {
  const isProfessional =
    isProfessionalPublisher ?? (publisherType === "agency" || publisherType === "agent");
  const showPublisherCard = isProfessional || publisherType === "agency";
  const showOwnerContact = isProfessional && !isAssigned;
  const isAgency = !showPublisherCard && values.registrantType === "agency";
  const isPersonal = !showPublisherCard && values.registrantType === "personal";

  const isCrmUser = isCrmSource && (values.targetOwnerType === "user" || !values.targetOwnerType);
  const isChatDisabled = isCrmUser && !isTargetUserAuthorized;
  const chatDisabledNotice = isChatDisabled
    ? "به دلیل عدم ثبت نام واقعی کاربر فعلا نمی توان با صاحب ملک چت کرد"
    : undefined;
  const personalMobile = isCrmUser ? (mobile || values.phoneNumber || profileMobile) : profileMobile;

  return (
    <div className="space-y-4">
      {showPublisherCard ? (
        <AgencyPublisherFields
          canChangePublisher={canChangePublisher}
          isConsultant={agencyPublisherIsConsultant}
          logoUrl={agencyPublisherLogoUrl}
          name={agencyPublisherName || values.publisherName || "آژانس"}
          onChangePublisher={onChangePublisher ?? (() => undefined)}
          subtitle={agencyPublisherSubtitle}
        />
      ) : allowAssignmentChoice ? (
        <RegistrantTypeFields
          error={errors.registrantType}
          onSelectAgency={onSelectAgency}
          onSelectPersonal={onSelectPersonal}
          registrantType={values.registrantType}
        />
      ) : null}

      {showOwnerContact ? (
        <AgencyOwnerContactFields
          errors={errors}
          onSetField={onSetField}
          ownerExactAddress={values.ownerExactAddress}
          ownerFullName={values.ownerFullName}
          ownerPhone={values.ownerPhone}
        />
      ) : null}

      {isPersonal ? (
        <PersonalContactFields
          chatDisabledNotice={chatDisabledNotice}
          chatEnabled={isChatDisabled ? false : values.chatEnabled}
          contactError={errors.contactMethods}
          isChatDisabled={isChatDisabled}
          mobile={personalMobile}
          onSetField={onSetField}
          phoneEnabled={values.phoneEnabled}
        />
      ) : null}

      {isAgency ? (
        <AgencyContactFields
          errors={errors}
          mobile={mobile}
          onSetField={onSetField}
          ownerExactAddress={values.ownerExactAddress}
          ownerFullName={values.ownerFullName}
        />
      ) : null}

      {!showPublisherCard && values.registrantType ? (
        <SocialFields
          onSetField={onSetField}
          telegram={values.telegram}
          whatsapp={values.whatsapp}
        />
      ) : null}

      <div data-field-key="title" className="border-outline border-t border-dashed pt-5">
        <div className="text-on-surface mb-3 text-right text-base leading-7 font-semibold">
          عنوان آگهی{" "}
          <Typography
            as="span"
            variant="body"
            size="medium"
            weight="regular"
            className="text-error"
          >
            *
          </Typography>
        </div>
        <InputBox
          error={errors.title}
          floatingLabel="عنوان آگهی *"
          leadingSlot={
            label ? (
              <span className="text-on-surface shrink-0 text-sm font-medium whitespace-nowrap">
                {label} -
              </span>
            ) : undefined
          }
          maxLength={50}
          onChange={(value) => onSetField("title", value.slice(0, 50))}
          placeholder="عنوان خود را وارد کنید"
          value={values.title}
        />
      </div>

      <div data-field-key="description">
        <div className="text-on-surface mb-3 text-right text-base leading-7 font-semibold">
          توضیحات آگهی{" "}
          <Typography
            as="span"
            variant="body"
            size="medium"
            weight="regular"
            className="text-error"
          >
            *
          </Typography>
        </div>
        <label
          className={`bg-surface text-on-surface focus-within:border-primary block min-h-32 w-full rounded-[12px] border px-4 py-3 text-right text-base leading-6 font-normal ${
            errors.description ? "border-error" : "border-outline"
          }`}
        >
          <textarea
            aria-invalid={Boolean(errors.description)}
            className="placeholder:text-on-surface-variant-low min-h-24 w-full resize-none border-0 bg-transparent p-0 text-right outline-none"
            maxLength={1000}
            onChange={(event) => onSetField("description", event.target.value.slice(0, 1000))}
            placeholder="اطلاعات بیشتر را وارد کنید..."
            value={values.description}
          />
        </label>
        <FieldError message={errors.description} />
      </div>
    </div>
  );
}
