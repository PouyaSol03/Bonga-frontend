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

export function ConcentricCirclesBackground() {
  return (
    <svg
      aria-hidden="true"
      className="text-surface pointer-events-none absolute top-1/2 right-[52px] z-0 translate-x-1/2 -translate-y-1/2"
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
