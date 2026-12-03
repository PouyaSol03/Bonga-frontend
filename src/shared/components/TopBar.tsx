import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router";
import { canGoBackInApp } from "../navigation/navigation";
import LinearArrowLeft2 from "../icons/LinearArrowLeft2";
import LinearArrowRight2 from "../icons/LinearArrowRight2";
import BoldBookmarkSolid from "../icons/BoldBookmarkSolid";
import LinearBookmarkSolid from "../icons/LinearBookmarkSolid";
import SearchBarSearchIcon from "../icons/SearchBarSearchIcon";
import { SearchBar } from "../ui/SearchBar";
import { Typography } from "../ui/Typography";
import { Button } from "../ui/Button";

type TopBarAction = {
  icon: ReactNode;
  id: string;
  label: string;
  onClick?: () => void;
  state?: unknown;
  to?: string;
};

type TopBarSearch = {
  label: string;
  onClick?: () => void;
  onSavedClick?: () => void;
  isSaved?: boolean;
  isSaving?: boolean;
  isSavedDisabled?: boolean;
  savedCount?: number;
  savedLabel?: string;
};

export type TopBarProps = {
  actions?: TopBarAction[];
  backIconDirection?: "left" | "right";
  backLabel?: string;
  backState?: unknown;
  backTo?: string;
  centerSlot?: ReactNode;
  centerClassName?: string;
  className?: string;
  contentClassName?: string;
  heightClassName?: string;
  onBack?: () => void;
  placement?: "layout" | "inline";
  reserveEndSpace?: boolean;
  reserveStartSpace?: boolean;
  search?: TopBarSearch;
  showBack?: boolean;
  startSlot?: ReactNode;
  title?: string;
  titleClassName?: string;
};

type LayoutTopBarProps = Omit<TopBarProps, "placement">;

type TopBarLayoutContextValue = {
  setTopBar: (props: LayoutTopBarProps | null) => void;
};

type RegisteredTopBar = {
  resetKey: string;
  props: LayoutTopBarProps;
};

const TopBarLayoutContext = createContext<TopBarLayoutContextValue | null>(null);

function TopBarBookmarkIcon({ filled = false }: { filled?: boolean }) {
  const BookmarkIcon = filled ? BoldBookmarkSolid : LinearBookmarkSolid;

  return <BookmarkIcon aria-hidden="true" className="h-6 w-6" />;
}

function TopBarBackIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  const ArrowIcon = direction === "left" ? LinearArrowLeft2 : LinearArrowRight2;

  return <ArrowIcon aria-hidden="true" className="h-6 w-6" />;
}

function TopBarIconButton({ action }: { action: TopBarAction }) {
  const className =
    "grid h-10 w-10 shrink-0 place-items-center rounded-full text-on-surface focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-primary/25 active:bg-surface-container-high";

  if (action.to) {
    return (
      <Link aria-label={action.label} className={className} state={action.state} to={action.to}>
        {action.icon}
      </Link>
    );
  }

  return (
    <Button
      unstyled
      aria-label={action.label}
      className={className}
      onClick={action.onClick}
      type="button"
    >
      {action.icon}
    </Button>
  );
}

function TopBarBackButton({
  backIconDirection = "right",
  backLabel,
  backState,
  backTo,
  onBack,
}: {
  backIconDirection?: "left" | "right";
  backLabel?: string;
  backState?: unknown;
  backTo?: string;
  onBack?: () => void;
}) {
  const navigate = useNavigate();
  const label = backLabel ?? "بازگشت";

  return (
    <Button
      unstyled
      aria-label={label}
      className="text-on-surface focus-visible:outline-primary/25 active:bg-surface-container-high grid h-10 w-10 shrink-0 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-[-3px]"
      onClick={() => {
        if (onBack) {
          onBack();
          return;
        }

        if (backTo) {
          navigate(backTo, { replace: true, state: backState });
          return;
        }

        if (window.history.state?.idx > 0 || canGoBackInApp()) {
          navigate(-1);
          return;
        }

        navigate("/account", { replace: true });
      }}
      type="button"
    >
      <TopBarBackIcon direction={backIconDirection} />
    </Button>
  );
}

function TopBarSearchButton({ search }: { search: TopBarSearch }) {
  const hasSavedAction = Boolean(search.onSavedClick);

  if (!hasSavedAction) {
    return (
      <SearchBar aria-label={search.label} compact onClick={search.onClick} text={search.label} />
    );
  }

  return (
    <div
      className="border-outline bg-surface text-on-surface-variant-low focus-within:outline-primary/25 relative flex h-12 w-full min-w-0 items-center overflow-hidden rounded-xl border text-right text-sm leading-5 font-normal focus-within:outline-3 focus-within:outline-offset-[-3px]"
      dir="rtl"
    >
      <Button
        unstyled
        aria-label={search.label}
        className="text-on-surface-variant-low flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3 bg-transparent py-0 ps-0 pe-3 text-right text-sm leading-5 font-normal"
        onClick={search.onClick}
        type="button"
      >
        <SearchBarSearchIcon aria-hidden="true" className="text-on-surface-variant-low h-5 w-5 shrink-0" />
        <span aria-hidden="true" className="bg-outline h-6 w-px shrink-0" />
        <Typography
          as="span"
          variant="body"
          size="medium"
          weight="regular"
          className="min-w-0 flex-1 truncate text-right"
        >
          {search.label}
        </Typography>
      </Button>

      {hasSavedAction ? (
        <Button
          unstyled
          aria-label={search.savedLabel ?? "جستجوی ذخیره شده"}
          aria-pressed={search.isSaved}
          className="text-on-surface relative grid h-12 w-12 shrink-0 place-items-center bg-transparent transition-colors [-webkit-tap-highlight-color:transparent] focus:bg-transparent active:bg-transparent disabled:cursor-not-allowed disabled:opacity-50"
          disabled={search.isSaving || search.isSavedDisabled}
          onClick={(event) => {
            event.stopPropagation();
            search.onSavedClick?.();
          }}
          type="button"
        >
          <TopBarBookmarkIcon filled={Boolean(search.isSaved)} />
          {search.savedCount && search.savedCount > 0 ? (
            <Typography
              as="span"
              variant="label"
              size="small"
              weight="semibold"
              className="bg-primary text-on-primary absolute top-1 right-1 grid min-h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] leading-4 font-bold"
            >
              {search.savedCount > 99
                ? "۹۹+"
                : new Intl.NumberFormat("fa-IR").format(search.savedCount)}
            </Typography>
          ) : null}
        </Button>
      ) : null}
    </div>
  );
}

function TopBarView({
  actions = [],
  backIconDirection = "right",
  backLabel,
  backState,
  backTo,
  centerSlot,
  centerClassName = "px-2",
  className = "",
  contentClassName = "px-2",
  heightClassName = "h-14",
  onBack,
  reserveEndSpace = false,
  reserveStartSpace = false,
  search,
  showBack = true,
  startSlot,
  title,
  titleClassName = "text-base font-semibold leading-6",
}: LayoutTopBarProps) {
  const hasStartSlot = startSlot !== undefined || actions.length > 0;
  const hasBack = showBack && (backTo || onBack);

  return (
    <header className={`bg-surface-container shrink-0 ${heightClassName} ${className}`} dir="rtl">
      <div className={`flex h-full min-w-0 items-center [direction:ltr] ${contentClassName}`}>
        {hasStartSlot || reserveStartSpace ? (
          <div className="flex h-10 min-w-10 shrink-0 items-center gap-2">
            {startSlot ??
              actions.map((action) => <TopBarIconButton action={action} key={action.id} />)}
          </div>
        ) : null}

        <div className={`min-w-0 flex-1 [direction:rtl] ${centerClassName}`}>
          {centerSlot ? (
            centerSlot
          ) : search ? (
            <TopBarSearchButton search={search} />
          ) : title ? (
            <Typography
              as="h1"
              variant="title"
              size="large"
              weight="semibold"
              className={`text-on-surface m-0 truncate text-right ${titleClassName}`}
            >
              {title}
            </Typography>
          ) : null}
        </div>

        {hasBack ? (
          <TopBarBackButton
            backIconDirection={backIconDirection}
            backLabel={backLabel}
            backState={backState}
            backTo={backTo}
            onBack={onBack}
          />
        ) : reserveEndSpace ? (
          <div className="h-10 w-10 shrink-0" />
        ) : null}
      </div>
    </header>
  );
}

export function TopBar({ placement = "layout", ...props }: TopBarProps) {
  const layoutContext = useContext(TopBarLayoutContext);
  const shouldUseLayout = Boolean(layoutContext && placement === "layout");

  useLayoutEffect(() => {
    if (!shouldUseLayout || !layoutContext) return;

    layoutContext.setTopBar(props);
    // ponytail: preserve top bar configuration across unmount so entering page replaces it smoothly without teardown flicker
  }, [
    layoutContext,
    shouldUseLayout,
    props.actions,
    props.backIconDirection,
    props.backLabel,
    props.backState,
    props.backTo,
    props.centerClassName,
    props.centerSlot,
    props.className,
    props.contentClassName,
    props.heightClassName,
    props.onBack,
    props.reserveEndSpace,
    props.reserveStartSpace,
    props.search,
    props.showBack,
    props.startSlot,
    props.title,
    props.titleClassName,
  ]);

  if (shouldUseLayout) {
    return null;
  }

  return <TopBarView {...props} />;
}

export function TopBarLayoutProvider({
  children,
  defaultTopBar,
  resetKey,
}: {
  children: ReactNode;
  defaultTopBar: LayoutTopBarProps;
  resetKey: string;
}) {
  const [registeredTopBar, setRegisteredTopBar] = useState<RegisteredTopBar | null>(null);
  const setTopBar = useCallback((props: LayoutTopBarProps | null) => {
    setRegisteredTopBar(props ? { props, resetKey } : null);
  }, [resetKey]);
  const contextValue = useMemo<TopBarLayoutContextValue>(() => ({ setTopBar }), [setTopBar]);
  const isSamePath = registeredTopBar?.resetKey.split("?")[0] === resetKey.split("?")[0];
  const topBar = isSamePath && registeredTopBar ? registeredTopBar.props : defaultTopBar;

  return (
    <TopBarLayoutContext.Provider value={contextValue}>
      <TopBarView {...topBar} />
      {children}
    </TopBarLayoutContext.Provider>
  );
}
