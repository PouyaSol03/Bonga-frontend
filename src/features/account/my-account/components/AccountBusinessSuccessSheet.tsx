import { BottomSheet } from "../../../../shared/components/BottomSheet";
import { Typography } from "../../../../shared/ui/Typography";

export function AccountBusinessSuccessSheet({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {

  return (
    <BottomSheet
      ariaLabel="ثبت موفق حساب"
      className="rounded-t-[20px]"
      contentClassName="px-3 pb-6"
      heightClassName="h-auto"
      isOpen={isOpen}
      onClose={onClose}
      panelPaddingClassName="pt-3"
      showHeader={false}
      showHeaderDivider={false}
      zIndexClassName="z-[999]"
    >
      <div className="px-4 text-center">
        <div className="mx-auto grid h-[132px] w-[132px] place-items-center rounded-full">
          <img src="/vectors/States.svg" alt="" />
        </div>
        <Typography
          as="h2"
          variant="title"
          size="medium"
          weight="semibold"
          className="text-tertiary m-0 mt-6"
        >
          حساب شما با موفقیت ثبت شد
        </Typography>
        <div className="text-on-surface-variant mt-2 flex flex-col gap-2.5 text-right">
          <Typography
            as="p"
            variant="body"
            size="medium"
            weight="regular"
            className="m-0 flex gap-2"
          >
            <Typography
              as="span"
              variant="body"
              size="medium"
              weight="regular"
              className="bg-tertiary mt-2 h-1.25 w-1.25 shrink-0 rounded-full"
            />
            <Typography as="span" variant="body" size="medium" weight="regular">
              پنل آژانس شما به مدت یک ماه رایگان فعال شد و اعتبار رایگان نیز به حساب شما اضافه شد.
            </Typography>
          </Typography>
          <Typography
            as="p"
            variant="body"
            size="medium"
            weight="regular"
            className="m-0 flex gap-2"
          >
            <Typography
              as="span"
              variant="body"
              size="medium"
              weight="regular"
              className="bg-tertiary mt-2 h-1.25 w-1.25 shrink-0 rounded-full"
            />
            <Typography as="span" variant="body" size="medium" weight="regular">
              حالا می‌توانید از پنل آژانس استفاده کنید و آگهی‌های خود را ثبت و منتشر کنید.
            </Typography>
          </Typography>
        </div>
      </div>
    </BottomSheet>
  );
}
