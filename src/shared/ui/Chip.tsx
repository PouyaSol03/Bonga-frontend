import { cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn, focusRing } from "../../design-system/classes";
import LinearCancelSmall from "../icons/LinearCancelSmall";
import { Typography } from "./Typography";
import { Button } from "./Button";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  onRemove?: () => void;
  removable?: boolean;
  removeIcon?: ReactNode;
  selected?: boolean;
  showCheck?: boolean;
};

function SelectedCheckIcon({
  shouldReduceMotion = false,
}: {
  shouldReduceMotion?: boolean | null;
}) {
  return (
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 20 20">
      <motion.path
        animate={{ pathLength: 1 }}
        d="M4.5 10.2l3.4 3.4 7.6-8"
        initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
        transition={{ delay: 0.05, duration: 0.22, ease: "easeOut" }}
      />
    </svg>
  );
}

export function Chip({
  children,
  className = "",
  disabled = false,
  icon,
  onRemove,
  removable = false,
  removeIcon,
  selected = false,
  showCheck = false,
  type = "button",
  ...props
}: ChipProps) {
  const shouldReduceMotion = useReducedMotion();

  const renderedIcon =
    icon && isValidElement<{ className?: string }>(icon)
      ? cloneElement(icon, {
          className: cn("shrink-0", selected ? "text-primary" : "", icon.props.className ?? ""),
        })
      : icon;

  const chipContent = (
    <>
      <AnimatePresence initial={false}>
        {selected && showCheck && !removable && !icon && (
          <motion.span
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { marginInlineEnd: 2, opacity: 1, scale: 1, width: 20 }
            }
            className="inline-flex shrink-0 items-center justify-center overflow-hidden"
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { marginInlineEnd: 0, opacity: 0, scale: 0.6, width: 0 }
            }
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { marginInlineEnd: 0, opacity: 0, scale: 0.6, width: 0 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.1 }
                : {
                    marginInlineEnd: { duration: 0.25, ease: [0.25, 1, 0.5, 1] },
                    opacity: { duration: 0.18 },
                    scale: { duration: 0.22, ease: "backOut" },
                    width: { duration: 0.25, ease: [0.25, 1, 0.5, 1] },
                  }
            }
          >
            <SelectedCheckIcon shouldReduceMotion={shouldReduceMotion} />
          </motion.span>
        )}
      </AnimatePresence>
      {renderedIcon}
      <Typography
        as="span"
        variant="label"
        size="medium"
        weight="medium"
        className="min-w-0 truncate"
      >
        {children}
      </Typography>
    </>
  );

  const shellClassName = cn(
    "inline-flex min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-[10px] border p-2 text-sm leading-5 font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform [direction:rtl]",
    selected
      ? "border-primary bg-primary/16 text-primary"
      : "border-outline bg-surface text-on-surface",
    disabled &&
      "border-outline/50 bg-surface-container text-on-surface-variant-low pointer-events-none cursor-not-allowed",
    className,
  );

  if (removable && selected && onRemove) {
    return (
      <span className={shellClassName}>
        <Button
          unstyled
          aria-pressed={selected}
          className={cn(
            "inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:cursor-not-allowed disabled:active:scale-100",
            focusRing,
          )}
          disabled={disabled}
          type={type}
          {...props}
        >
          {chipContent}
        </Button>
        <Button
          unstyled
          aria-label="حذف"
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:cursor-not-allowed disabled:active:scale-100",
            focusRing,
          )}
          disabled={disabled}
          onClick={onRemove}
          type="button"
        >
          {removeIcon ?? <LinearCancelSmall aria-hidden="true" className="h-5 w-5" />}
        </Button>
      </span>
    );
  }

  return (
    <Button
      unstyled
      aria-pressed={selected}
      className={cn(
        "inline-flex min-w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border p-2 text-sm leading-5 font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform [direction:rtl] active:scale-[0.97] active:duration-100",
        selected
          ? "border-primary bg-primary/16 text-primary"
          : "border-outline bg-surface text-on-surface",
        focusRing,
        "disabled:border-outline/50 disabled:bg-surface-container disabled:text-on-surface-variant-low disabled:pointer-events-none disabled:cursor-not-allowed disabled:active:scale-100",
        className,
      )}
      disabled={disabled}
      type={type}
      {...props}
    >
      {chipContent}
      {removable && selected
        ? (removeIcon ?? <LinearCancelSmall aria-hidden="true" className="h-5 w-5" />)
        : null}
    </Button>
  );
}
