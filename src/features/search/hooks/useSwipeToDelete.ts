import { useRef, useState } from "react";

export function useSwipeToDelete({
  isDeleting,
  onDelete,
  threshold = 64,
}: {
  isDeleting: boolean;
  onDelete: () => void;
  threshold?: number;
}) {
  const pointerStartXRef = useRef<number | null>(null);
  const pointerStartOffsetRef = useRef(0);
  const didSwipeRef = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);

  const finishSwipe = (event?: React.PointerEvent<HTMLElement>) => {
    if (event && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragOffset >= threshold && !isDeleting) {
      onDelete();
    }
    const shouldSuppressClick = didSwipeRef.current;
    setDragOffset(0);
    pointerStartXRef.current = null;
    pointerStartOffsetRef.current = 0;

    if (shouldSuppressClick) {
      window.setTimeout(() => {
        didSwipeRef.current = false;
      }, 0);
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (isDeleting) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("[data-delete-action='true']")) return;
    pointerStartXRef.current = event.clientX;
    pointerStartOffsetRef.current = dragOffset;
    didSwipeRef.current = false;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (pointerStartXRef.current === null || isDeleting) return;
    const delta = event.clientX - pointerStartXRef.current;
    const offset = Math.min(80, Math.max(0, pointerStartOffsetRef.current + delta));
    if (offset > 5) {
      if (!didSwipeRef.current) {
        didSwipeRef.current = true;
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      }
      setDragOffset(offset);
    } else if (didSwipeRef.current) {
      setDragOffset(offset);
    }
  };

  return {
    didSwipeRef,
    dragOffset,
    pointerProps: {
      onPointerCancel: finishSwipe,
      onPointerDown,
      onPointerMove,
      onPointerUp: finishSwipe,
      style: { touchAction: "pan-y" as const },
    },
  };
}
