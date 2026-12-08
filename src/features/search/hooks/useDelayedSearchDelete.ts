import { useEffect, useRef, useState } from "react";

const REMOVE_TRANSITION_MS = 180;

export function useDelayedSearchDelete(onDelete: (id: string | number) => void) {
  const removeTimerRef = useRef<number | null>(null);
  const [removingId, setRemovingId] = useState<string | number | null>(null);

  useEffect(() => {
    return () => {
      if (removeTimerRef.current !== null) {
        window.clearTimeout(removeTimerRef.current);
      }
    };
  }, []);

  const deleteItem = (id: string | number) => {
    if (removingId !== null) return;

    setRemovingId(id);
    removeTimerRef.current = window.setTimeout(() => {
      onDelete(id);
      setRemovingId(null);
      removeTimerRef.current = null;
    }, REMOVE_TRANSITION_MS);
  };

  return { deleteItem, removingId };
}
