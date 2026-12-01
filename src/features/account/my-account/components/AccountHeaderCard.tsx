import { toPersianNumber } from "../../../../shared/lib/numberUtils";
import { formatMobileForDisplay } from "../../../auth/api/auth.service";
import { Typography } from "../../../../shared/ui/Typography";
import { AccountProfileAvatar } from "./AccountProfileAvatar";

interface AccountHeaderCardProps {
  avatarUrl?: string;
  name: string;
  mobile?: string;
}

// Derived from the "Concentric patterns" Figma shader (shape = Circle, ringCount = 20, falloff = 1, zoom = 1).
const CARD_HEIGHT_PX = 88;
const RING_COUNT = 20;
const FALLOFF = 1;
const RING_STEP = CARD_HEIGHT_PX / RING_COUNT;
const RING_STROKE_WIDTH = RING_STEP * 0.5;
const AVATAR_INNER_RADIUS = 34;
const PATTERN_MAX_RADIUS = 460;
const PATTERN_CENTER = PATTERN_MAX_RADIUS;
const PATTERN_SIZE = PATTERN_MAX_RADIUS * 2;

const CONCENTRIC_RINGS = (() => {
  const rings: Array<{ r: number; opacity: number }> = [];
  const startIndex = Math.max(0, Math.floor(AVATAR_INNER_RADIUS / RING_STEP));
  const endIndex = Math.ceil(PATTERN_MAX_RADIUS / RING_STEP);

  for (let i = startIndex; i < endIndex; i += 1) {
    const distance = (i + 0.25) / RING_COUNT;
    const opacity = Math.exp(-distance * FALLOFF);
    if (opacity < 0.005) break;
    rings.push({
      r: (i + 0.25) * RING_STEP,
      opacity: Number(opacity.toFixed(4)),
    });
  }

  return rings;
})();

function ConcentricCirclesBackground() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-[52px] z-0 translate-x-1/2 -translate-y-1/2 text-surface"
      fill="none"
      height={PATTERN_SIZE}
      viewBox={`0 0 ${PATTERN_SIZE} ${PATTERN_SIZE}`}
      width={PATTERN_SIZE}
    >
      {CONCENTRIC_RINGS.map((ring, index) => (
        <circle
          key={index}
          cx={PATTERN_CENTER}
          cy={PATTERN_CENTER}
          r={ring.r}
          stroke="currentColor"
          strokeOpacity={ring.opacity}
          strokeWidth={RING_STROKE_WIDTH}
        />
      ))}
    </svg>
  );
}

export function AccountHeaderCard({ avatarUrl, name, mobile }: AccountHeaderCardProps) {
  const formattedMobile = mobile
    ? toPersianNumber(formatMobileForDisplay(mobile))
    : "";

  return (
    <div
      aria-label="مشخصات حساب کاربری"
      className="relative flex h-[88px] min-h-[88px] items-center overflow-hidden rounded-[24px] bg-[#F3F3F3] dark:bg-surface-container-high px-4 select-none"
    >
      <ConcentricCirclesBackground />

      {/* RTL Content: First child is Avatar on the RIGHT, second is Text to the LEFT */}
      <div className="relative z-10 flex w-full items-center gap-3.5 [direction:rtl]">
        {/* Avatar on the right */}
        <div className="relative shrink-0">
          <AccountProfileAvatar
            avatarUrl={avatarUrl}
            className="h-[72px] w-[72px] rounded-full ring-[3.5px] ring-white shadow-xs overflow-hidden"
            iconClassName="h-8 w-8 text-on-surface-variant-low"
            label={name || "کاربر"}
          />
        </div>

        {/* Text next to avatar on the left */}
        <div className="min-w-0 flex-1 text-right">
          <Typography
            as="h2"
            variant="label"
            size="large"
            weight="semibold"
            className="m-0 truncate text-[#1F1F1F] dark:text-on-surface"
          >
            {name || "کاربر شناسا"}
          </Typography>
          {formattedMobile ? (
            <Typography
              as="p"
              variant="label"
              size="medium"
              weight="medium"
              className="m-0 mt-1 text-[#706563] dark:text-on-surface-variant-low text-right [direction:ltr]"
            >
              {formattedMobile}
            </Typography>
          ) : null}
        </div>
      </div>
    </div>
  );
}
