import { useNavigate } from "react-router";

import { TopBar } from "../../../shared/components/TopBar";
import LinearWalletAdd from "../../../shared/icons/LinearWalletAdd";
import { PageFrame } from "../../../shared/layout/PageFrame";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";

export function AccountPanelRestrictedPage() {
  const navigate = useNavigate();

  return (
    <PageFrame
      className="bg-surface text-on-surface relative flex min-h-0 flex-col overflow-hidden [direction:rtl]"
      variant="flush"
    >
      <TopBar backTo="/account" title="" />

      <main className="bg-surface flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4">
        <section
          aria-labelledby="panel-restricted-title"
          className="relative flex max-h-full max-w-full flex-col items-center gap-y-4 text-center"
        >
          <img src="/vectors/LockIcon.svg" alt="" />
          <div className="flex flex-col items-center gap-y-2">
            <Typography as="h2" id="panel-restricted-title" variant="title" size="medium" weight="semibold">
              دسترسی محدود!
            </Typography>
            <Typography
              as="p"
              variant="body"
              size="medium"
              weight="regular"
              className="text-on-surface-variant text-center"
            >
              برای دسترسی کامل به امکانات سامانه
              <br />
              ابتدا اعتبار زمانی پنل خود را فعال کنید.
              <br />
              سپس یکی از بسته‌های اعتباری را خریداری کنید.
            </Typography>
          </div>
          <Button
            unstyled
            className="bg-primary text-on-primary inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4"
            onClick={() => navigate("/account/credit/panel")}
            type="button"
          >
            <LinearWalletAdd color="currentColor" className="text-on-primary h-5 w-5" />
            <Typography as="span" variant="label" size="large" weight="semibold">
              افزایش اعتبار
            </Typography>
          </Button>
        </section>
      </main>
    </PageFrame>
  );
}
