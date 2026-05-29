import { useMemo, useState } from "react";
import { Bell, CheckCheck, PackageCheck, PawPrint, ShoppingBag } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "../../app/query-client";
import { useNotifications } from "../../hooks/use-notifications";
import {
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "../../services/notification-service";

function formatTime(value?: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function NotificationIcon({ type }: { type: AppNotification["type"] }) {
  const Icon =
    type === "booking_created"
      ? PawPrint
      : type === "order_created"
        ? ShoppingBag
        : PackageCheck;

  return (
    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
      <Icon size={19} strokeWidth={2.5} />
    </div>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data } = useNotifications();
  const notifications = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const visibleCount = useMemo(() => Math.min(unreadCount, 99), [unreadCount]);

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dde2ec] bg-white text-[#111827] shadow-sm transition hover:border-[#cdbdff] hover:bg-[#faf8ff]"
        aria-label="Buka notifikasi"
      >
        <Bell size={18} />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#ff3347] px-1 text-[10px] font-extrabold text-white">
            {visibleCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            className="fixed inset-0 z-40 cursor-default bg-transparent"
            onClick={() => setOpen(false)}
          />
          <section className="absolute right-0 top-12 z-50 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-[18px] border border-[#e1e5ee] bg-white shadow-[0_22px_60px_rgba(18,24,48,0.18)]">
            <div className="flex items-center justify-between border-b border-[#eef1f6] px-5 py-4">
              <div>
                <h3 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#111827]">
                  Notifikasi
                </h3>
                <p className="mt-0.5 text-[11px] font-semibold text-[#6b7280]">
                  {unreadCount > 0
                    ? `${unreadCount} belum dibaca`
                    : "Semua sudah dibaca"}
                </p>
              </div>
              <button
                type="button"
                disabled={!unreadCount || markAllRead.isPending}
                onClick={() => markAllRead.mutate()}
                className="flex items-center gap-1.5 rounded-full bg-[#f1ecff] px-3 py-2 text-[11px] font-extrabold text-[#6100e8] transition hover:bg-[#e7dcff] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CheckCheck size={14} />
                Tandai semua dibaca
              </button>
            </div>

            <div className="max-h-[430px] overflow-y-auto">
              {notifications.length ? (
                notifications.map((notification) => {
                  const unread = !notification.readAt;
                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => {
                        if (unread) markRead.mutate(notification.id);
                      }}
                      className={`flex w-full gap-3 border-b border-[#eef1f6] px-5 py-4 text-left transition hover:bg-[#f8f5ff] ${unread ? "bg-[#f3eeff]" : "bg-white"}`}
                    >
                      <NotificationIcon type={notification.type} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="line-clamp-1 text-[13px] font-extrabold text-[#111827]">
                            {notification.title}
                          </p>
                          {unread ? (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#6100e8]" />
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12px] font-semibold leading-relaxed text-[#5b6477]">
                          {notification.message}
                        </p>
                        <p className="mt-2 text-[10px] font-bold text-[#8a91a1]">
                          {formatTime(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="grid min-h-[260px] place-items-center px-6 py-10 text-center">
                  <div>
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
                      <Bell size={28} />
                    </div>
                    <p className="mt-4 text-[14px] font-extrabold text-[#111827]">
                      Belum ada notifikasi
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                      Pesanan dan booking baru akan muncul di sini.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
