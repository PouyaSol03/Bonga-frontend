import LinearArrowRight1 from "../icons/LinearArrowRight1";
import { Button } from "../ui/Button";
import { Typography } from "../ui/Typography";

function AccessDeniedIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[66px] w-[66px]"
      fill="none"
      viewBox="0 0 66 66"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M33 4.5 54 12v16.2c0 14.5-8.8 25.2-21 32.1C20.8 53.4 12 42.7 12 28.2V12l21-7.5Z"
        fill="currentColor"
        className="text-secondary-container"
      />
      <path
        d="M25.5 29.5v-4.2a7.5 7.5 0 0 1 15 0v4.2"
        stroke="var(--color-surface)"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <rect
        x="21"
        y="28"
        width="24"
        height="17"
        rx="3"
        fill="var(--color-surface)"
      />
    </svg>
  );
}

export function AccessDeniedState({ onBack }: { onBack: () => void }) {
  return (
    <div
      className="bg-surface mx-auto flex h-full min-h-0 w-full items-center justify-center px-6"
      dir="rtl"
    >
      <div className="mx-auto flex w-full max-w-[320px] flex-col items-center text-center">
        <div className="mb-6">
          <AccessDeniedIcon />
        </div>

        <Typography
          as="h2"
          variant="title"
          size="medium"
          weight="semibold"
          className="text-on-surface m-0 text-base leading-6 font-semibold"
        >
          دسترسی به این بخش امکان‌پذیر نیست
        </Typography>

        <Typography
          as="p"
          variant="body"
          size="medium"
          weight="regular"
          className="text-on-surface-variant m-0 mt-2 text-sm leading-6"
        >
          شما مجوز استفاده از این بخش را ندارید.
          <br />
          در صورت نیاز، با حساب کاربری دارای دسترسی مناسب وارد شوید یا از مدیر سامانه درخواست دسترسی
          کنید.
        </Typography>

        <Button
          unstyled
          className="bg-primary text-on-primary mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-medium transition"
          onClick={onBack}
          type="button"
        >
          <LinearArrowRight1 className="h-5 w-5" />
          <Typography as="span" variant="body" size="medium" weight="regular">
            بازگشت
          </Typography>
        </Button>
      </div>
    </div>
  );
}
