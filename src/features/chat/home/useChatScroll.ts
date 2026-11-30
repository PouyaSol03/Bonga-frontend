import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type UseChatScrollOptions = {
  threadId?: string | null;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadOlder?: () => void;
};

const TOP_LOAD_THRESHOLD_PX = 80;

export function useChatScroll(
  messageCount: number,
  sentCount: number,
  { threadId, hasNextPage = false, isFetchingNextPage = false, onLoadOlder }: UseChatScrollOptions = {},
) {
  const chatScrollRef = useRef<HTMLElement | null>(null);
  const [, setHasMoreMessagesBelow] = useState(false);
  const didInitialScrollRef = useRef(false);
  const prevThreadIdRef = useRef(threadId);
  const prevMessageCountRef = useRef(0);
  const prevSentCountRef = useRef(0);
  const pendingPrependRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);

  const updateScrollShadow = useCallback(() => {
    const scrollElement = chatScrollRef.current;
    if (!scrollElement) return;
    const distanceFromBottom =
      scrollElement.scrollHeight - scrollElement.scrollTop - scrollElement.clientHeight;
    setHasMoreMessagesBelow(distanceFromBottom > 8);

    if (
      didInitialScrollRef.current &&
      hasNextPage &&
      !isFetchingNextPage &&
      onLoadOlder &&
      scrollElement.scrollTop <= TOP_LOAD_THRESHOLD_PX
    ) {
      pendingPrependRef.current = {
        scrollHeight: scrollElement.scrollHeight,
        scrollTop: scrollElement.scrollTop,
      };
      onLoadOlder();
    }
  }, [hasNextPage, isFetchingNextPage, onLoadOlder]);

  useEffect(() => {
    const scrollElement = chatScrollRef.current;
    if (!scrollElement) return;
    const distanceFromBottom =
      scrollElement.scrollHeight - scrollElement.scrollTop - scrollElement.clientHeight;
    setHasMoreMessagesBelow(distanceFromBottom > 8);

    const frame = window.requestAnimationFrame(() => {
      const el = chatScrollRef.current;
      if (!el) return;
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
      setHasMoreMessagesBelow(dist > 8);
    });
    const onResize = () => {
      const el = chatScrollRef.current;
      if (!el) return;
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
      setHasMoreMessagesBelow(dist > 8);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [messageCount, sentCount]);

  useLayoutEffect(() => {
    const scrollElement = chatScrollRef.current;
    if (!scrollElement) return;

    if (prevThreadIdRef.current !== threadId) {
      prevThreadIdRef.current = threadId;
      didInitialScrollRef.current = false;
      prevMessageCountRef.current = 0;
      prevSentCountRef.current = 0;
      pendingPrependRef.current = null;
    }

    if (pendingPrependRef.current && !isFetchingNextPage) {
      const { scrollHeight: prevHeight, scrollTop: prevTop } = pendingPrependRef.current;
      if (messageCount !== prevMessageCountRef.current) {
        scrollElement.scrollTop = scrollElement.scrollHeight - prevHeight + prevTop;
        pendingPrependRef.current = null;
        prevMessageCountRef.current = messageCount;
        prevSentCountRef.current = sentCount;
        return;
      }
    }

    if (messageCount > 0 && !didInitialScrollRef.current) {
      scrollElement.scrollTop = scrollElement.scrollHeight;
      didInitialScrollRef.current = true;
      prevMessageCountRef.current = messageCount;
      prevSentCountRef.current = sentCount;
      return;
    }

    if (messageCount > prevMessageCountRef.current || sentCount > prevSentCountRef.current) {
      scrollElement.scrollTo({ top: scrollElement.scrollHeight, behavior: "smooth" });
    }

    prevMessageCountRef.current = messageCount;
    prevSentCountRef.current = sentCount;
  }, [isFetchingNextPage, messageCount, sentCount, threadId]);

  return { chatScrollRef, updateScrollShadow };
}
