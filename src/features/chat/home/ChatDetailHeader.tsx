import { useNavigate } from "react-router";
import { TopBar } from "../../../shared/components/TopBar";
import { canGoBackInApp } from "../../../shared/navigation/navigation";
import { Typography } from "../../../shared/ui/Typography";
import { MoreVerticalIcon } from "./listIcons";

export function ChatDetailHeader({
  onOpenMenu,
  subtitle,
  title,
}: {
  onOpenMenu: () => void;
  subtitle?: string;
  title: string;
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state?.idx > 0 || canGoBackInApp()) {
      navigate(-1);
      return;
    }

    navigate("/chat", { replace: true });
  };

  return (
    <TopBar
      actions={[
        {
          icon: <MoreVerticalIcon className="h-6 w-6" />,
          id: "more",
          label: "گزینه‌های بیشتر",
          onClick: onOpenMenu,
        },
      ]}
      backLabel="بازگشت به چت‌ها"
      onBack={handleBack}
      centerSlot={
        <div className="min-w-0 text-right">
          <Typography
            as="h1"
            variant="title"
            size="medium"
            weight="semibold"
            className="text-on-surface m-0 truncate text-base leading-5 font-semibold"
          >
            {title}
          </Typography>
          {subtitle ? (
            <Typography
              as="p"
              variant="body"
              size="small"
              weight="regular"
              className="text-on-surface-variant-low mt-0.5 truncate text-[10px] leading-4 font-normal"
            >
              {subtitle}
            </Typography>
          ) : null}
        </div>
      }
      className="border-outline border-b"
      contentClassName="px-0"
      heightClassName={subtitle ? "h-[60px]" : "h-[52px]"}
    />
  );
}
