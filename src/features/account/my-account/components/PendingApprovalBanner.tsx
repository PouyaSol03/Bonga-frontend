import { Typography } from "../../../../shared/ui/Typography";

export function PendingApprovalBanner() {
  return (
    <div className="bg-warning-container/40 flex flex-col gap-2 rounded-2xl p-4 text-right">
      <div className="flex justify-start">
        <span className="bg-warning-container text-warning inline-flex items-center rounded-lg px-3 py-1.5">
          <Typography as="span" variant="label" size="medium" weight="semibold">
            در انتظار تایید
          </Typography>
        </span>
      </div>
      <Typography as="h3" variant="title" size="medium" weight="semibold" className="text-on-warning-container">
        کسب‌وکار شما در حال بررسی است
      </Typography>
      <Typography as="p" variant="body" size="small" weight="regular" className="text-on-warning-container/80">
        اطلاعات کسب‌وکار شما ثبت شده و در انتظار بررسی و تأیید توسط سامانه است. پس از تأیید، دسترسی
        کامل به امکانات پنل برای شما فعال می‌شود.
      </Typography>
    </div>
  );
}
