import { useEffect } from "react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import { queryClient } from "../app/query-client";
import { useAuthStore } from "../store/auth-store";
import type { AppNotification } from "../services/notification-service";

type SocketEnvelope<T> = {
  event: string;
  timestamp: string;
  data: T;
};

function getSocketUrl() {
  const explicit = import.meta.env.VITE_SOCKET_URL as string | undefined;
  if (explicit) return explicit.replace(/\/$/, "");

  const apiBase = (
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api/v1"
  ) as string;
  return apiBase.replace(/\/api\/v\d+\/?$/, "").replace(/\/$/, "");
}

export function useRealtimeNotifications() {
  const accessToken = useAuthStore((state) => state.tokens?.accessToken);

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(`${getSocketUrl()}/events`, {
      transports: ["websocket", "polling"],
      auth: { token: accessToken },
    });

    socket.on(
      "notification.created",
      (payload: SocketEnvelope<AppNotification>) => {
        const notification = payload.data;
        toast(notification.title, {
          description: notification.message,
          action:
            notification.resource === "tt_booking"
              ? {
                  label: "Lihat Booking",
                  onClick: () => {
                    window.location.href = "/bookings";
                  },
                }
              : notification.resource === "tt_orders"
                ? {
                    label: "Lihat POS",
                    onClick: () => {
                      window.location.href = "/orders";
                    },
                  }
                : undefined,
        });

        void queryClient.invalidateQueries({ queryKey: ["notifications"] });
        void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        void queryClient.invalidateQueries({ queryKey: ["bookings"] });
        void queryClient.invalidateQueries({ queryKey: ["orders"] });
      },
    );

    socket.on("booking.created", () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    });

    socket.on("order.created", () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [accessToken]);
}
