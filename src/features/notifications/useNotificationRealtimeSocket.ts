import { useEffect, useRef } from "react";
import type { NotificationItem } from "./api/notification.service";
import {
  disconnectNotificationSocket,
  subscribeToNotifications,
  type NotificationReadPayload,
} from "./api/notification-socket";
import { queryClient } from "../../shared/api/query-client";
import { queryKeys } from "../../shared/api/query-keys";
import { notificationsPerPage } from "./types";

type NotificationRealtimeHandlers = {
  onNotificationRead: (payload: NotificationReadPayload) => void;
  onNotificationReceived: (notification: NotificationItem) => void;
  refetchNotifications: () => Promise<unknown>;
  refetchUnreadCount: () => Promise<unknown>;
};

export function useNotificationRealtimeSocket(handlers: NotificationRealtimeHandlers) {
  // The controller passes new callback functions on every render. Keep them in a ref so the
  // socket subscribes once; otherwise every render reconnects and refetches in a loop.
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const socket = subscribeToNotifications({
      onSnapshot: (snapshot) => {
        if (typeof snapshot.unread_count === "number") {
          void handlersRef.current.refetchUnreadCount();
        }
      },
      perPage: notificationsPerPage,
    });

    const handleNewNotification = ({
      notification,
      unread_count: nextUnreadCount,
    }: {
      notification?: NotificationItem;
      unread_count?: number;
    }) => {
      if (notification) {
        handlersRef.current.onNotificationReceived(notification);
      }
      if (typeof nextUnreadCount === "number") {
        void handlersRef.current.refetchUnreadCount();
      }
    };

    const handleUnreadCount = ({ count }: { count?: number }) => {
      if (typeof count === "number") {
        void handlersRef.current.refetchUnreadCount();
      }
    };

    const handleRead = (payload: NotificationReadPayload) => {
      handlersRef.current.onNotificationRead(payload);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    };

    const handleConnect = () => {
      // Restore the stream after a reconnect, then refresh the snapshot.
      socket.emit("notification:subscribe", {
        page: "1",
        per_page: String(notificationsPerPage),
      });
      void handlersRef.current.refetchNotifications();
      void handlersRef.current.refetchUnreadCount();
    };

    const handleSocketError = () => {
      // Ignored
    };

    socket.on("connect", handleConnect);
    socket.on("notification:new", handleNewNotification);
    socket.on("notification:unread-count", handleUnreadCount);
    socket.on("notification:read", handleRead);
    socket.on("notification:error", handleSocketError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("notification:new", handleNewNotification);
      socket.off("notification:unread-count", handleUnreadCount);
      socket.off("notification:read", handleRead);
      socket.off("notification:error", handleSocketError);
      disconnectNotificationSocket();
    };
  }, []);
}
