import { useLocation, useNavigate } from "react-router";

import { setStoredActiveRole } from "../../../shared/auth/auth-storage";
import { TopBar } from "../../../shared/components/TopBar";
import { USER } from "../../../shared/constants/roles.constants";
import LinearUserAccount from "../../../shared/icons/LinearUserAccount";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";

export function AccountBusinessPendingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateTitle =
    location.state &&
    typeof location.state === "object" &&
    "title" in location.state &&
    typeof location.state.title === "string"
      ? location.state.title
      : "در انتظار تایید";

  const goToPersonalAccount = () => {
    setStoredActiveRole(USER);
    navigate("/account", { replace: true });
  };

  return (
    <PageFrame
      className="bg-surface text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar backTo="/account" title={stateTitle} />
      <main className="bg-surface flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <div className="relative mb-6 grid h-16.5 w-16.5 place-items-center">
          <img src="/vectors/NotAuthorize.svg" alt="" />
        </div>
        <Typography
          as="h2"
          variant="title"
          size="medium"
          weight="semibold"
          className="text-on-surface m-0"
        >
          کسب‌وکار شما در حال بررسی است
        </Typography>
        <Typography
          as="p"
          variant="body"
          size="medium"
          weight="regular"
          className="text-on-surface-variant m-0 mt-2 max-w-[310px]"
        >
          اطلاعات کسب‌وکار شما ثبت شده و در انتظار بررسی و تأیید توسط سامانه است. پس از تأیید،
          دسترسی کامل به امکانات پنل برای شما فعال می‌شود.
        </Typography>
        <Button
          unstyled
          className="bg-primary text-on-primary mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4"
          onClick={goToPersonalAccount}
          type="button"
        >
          <LinearUserAccount className="h-5 w-5" />
          <Typography as="span" variant="label" size="large" weight="semibold">
            بازگشت به حساب شخصی
          </Typography>
        </Button>
      </main>
    </PageFrame>
  );
}
