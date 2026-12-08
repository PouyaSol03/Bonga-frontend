import { useState, type ReactNode } from "react";

import { isForbiddenApiError } from "../api/api";
import NoConnectionIcon from "../assets/icons/NoConnection.svg";
import ServerErrorIcon from "../assets/icons/ServerError.svg";
import RefreshIcon from "../assets/icons/RefreshIcon.svg";
import NotFoundIcon from "../assets/icons/404Error.svg";
import { Typography } from "../ui/Typography";
import { Button } from "../ui/Button";
import { AccessDeniedState } from "./AccessDeniedState";
import { isNoConnectionError, isNotFoundError, isServerError } from "./errorClassifiers";

export { AccessDeniedState, isNoConnectionError, isServerError };

type RetryHandler = () => void | Promise<void>;

type BaseErrorStateProps = {
  icon: string;
  title: string;
  description: ReactNode;
  retryLabel?: string;
  onRetry?: RetryHandler;
  className?: string;
  iconClassName?: string;
};

type ErrorStateProps = {
  onRetry?: RetryHandler;
  className?: string;
};

function BaseErrorState({
  icon,
  title,
  description,
  retryLabel = "تلاش مجدد",
  onRetry,
  className = "",
  iconClassName = "h-[66px] w-[66px]",
}: BaseErrorStateProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry || isRetrying) return;
    try {
      setIsRetrying(true);
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div
      dir="rtl"
      className={`bg-surface mx-auto flex h-full min-h-0 w-full items-center justify-center px-6 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-[320px] flex-col items-center text-center">
        <img src={icon} alt="" className={`mb-4 object-contain ${iconClassName}`} />
        <Typography as="h2" variant="title" size="medium" weight="semibold" className="text-on-surface mb-2">
          {title}
        </Typography>
        <Typography as="p" variant="body" size="medium" weight="regular" className="text-on-surface-variant mb-6">
          {description}
        </Typography>
        {onRetry ? (
          <Button
            unstyled
            type="button"
            onClick={handleRetry}
            disabled={isRetrying}
            className="bg-primary text-on-primary inline-flex h-10 min-w-[124px] items-center justify-center gap-2 rounded-[10px] px-5 text-[14px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!isRetrying && <img src={RefreshIcon} alt="" className="h-5 w-5 object-contain" />}
            <Typography as="span" variant="body" size="medium" weight="regular">
              {isRetrying ? "در حال تلاش..." : retryLabel}
            </Typography>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function RequestErrorState({
  error,
  onRetry,
  className,
}: ErrorStateProps & { error?: unknown }) {
  if (isForbiddenApiError(error)) {
    return (
      <AccessDeniedState
        onBack={() => {
          if (window.history.length > 1) {
            window.history.back();
            return;
          }
          window.location.assign("/account");
        }}
      />
    );
  }
  if (isServerError(error)) return <ServerErrorState onRetry={onRetry} className={className} />;
  if (isNotFoundError(error)) return <NotFoundErrorState onRetry={onRetry} className={className} />;
  return <NoConnectionState onRetry={onRetry} className={className} />;
}

export function NoConnectionState({ onRetry, className }: ErrorStateProps) {
  return (
    <BaseErrorState
      icon={NoConnectionIcon}
      title="اتصال برقرار نیست!"
      description="برای ادامه، اینترنت خود را بررسی کنید."
      onRetry={onRetry}
      className={className}
    />
  );
}

export function ServerErrorState({ onRetry, className }: ErrorStateProps) {
  return (
    <BaseErrorState
      icon={ServerErrorIcon}
      title="مشکلی پیش آمده است!"
      description="لطفاً چند لحظه دیگر دوباره تلاش کنید."
      onRetry={onRetry}
      className={className}
    />
  );
}

export function NotFoundErrorState({ onRetry, className }: ErrorStateProps) {
  return (
    <BaseErrorState
      icon={NotFoundIcon}
      title="صفحه پیدا نشد!"
      description={
        <>
          محتوایی که به دنبال آن هستید
          <br />
          در دسترس نیست.
        </>
      }
      onRetry={onRetry}
      className={className}
      iconClassName="h-[101px] w-[151.5px]"
    />
  );
}
