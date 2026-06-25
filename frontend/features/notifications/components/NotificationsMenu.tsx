"use client";

import { useEffect, useMemo, useState } from "react";
import { notificationsApi } from "../api";
import type { NotificationItem, NotificationScope } from "../types";

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
  }).format(new Date(value));
}

export function NotificationsMenu({
  scope,
  variant = "storefront",
}: Readonly<{
  scope: NotificationScope;
  variant?: "admin" | "storefront";
}>) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const unreadCount = useMemo(
    () => items.filter((item) => !item.readAt).length,
    [items],
  );
  const isAdmin = variant === "admin";

  async function loadNotifications(): Promise<void> {
    try {
      const nextItems = await notificationsApi.list(scope);
      setItems(nextItems);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không tải được thông báo");
    }
  }

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void loadNotifications();
    }, 0);
    const refreshTimer = window.setInterval(() => {
      void loadNotifications();
    }, 15000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(refreshTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  async function markAllRead(): Promise<void> {
    await notificationsApi.markAllRead(scope);
    await loadNotifications();
  }

  async function markRead(id: string): Promise<void> {
    await notificationsApi.markRead(scope, id);
    await loadNotifications();
  }

  return (
    <div className="relative">
      <button
        aria-label="Thông báo"
        className={
          isAdmin
            ? "relative grid size-10 place-items-center rounded-lg border text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            : "relative grid h-9 min-w-12 place-items-center rounded-full px-3 text-xs font-bold hover:bg-[#f0f1ec]"
        }
        onClick={() => {
          setIsOpen((value) => !value);
          void loadNotifications();
        }}
        title="Thông báo"
        type="button"
      >
        <BellIcon />
        {unreadCount ? (
          <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-2xl">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Thông báo</p>
              <p className="text-xs text-zinc-500">{unreadCount} chưa đọc</p>
            </div>
            <button
              className="text-xs font-semibold text-[#1b4332] disabled:text-zinc-400"
              disabled={!unreadCount}
              onClick={() => void markAllRead()}
              type="button"
            >
              Đọc hết
            </button>
          </div>

          {message ? (
            <p className="px-4 py-3 text-sm text-red-600">{message}</p>
          ) : null}

          <div className="max-h-96 overflow-y-auto">
            {items.length ? (
              items.map((item) => (
                <button
                  className={`block w-full border-b border-zinc-100 px-4 py-3 text-left last:border-0 ${
                    item.readAt ? "bg-white" : "bg-emerald-50/60"
                  }`}
                  key={item.id}
                  onClick={() => void markRead(item.id)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {formatTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-zinc-600">{item.message}</p>
                  <p className="mt-1 truncate text-[11px] font-semibold uppercase text-zinc-400">
                    {item.type}
                  </p>
                </button>
              ))
            ) : (
              <p className="px-4 py-6 text-center text-sm text-zinc-500">
                Chưa có thông báo.
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function BellIcon() {
  return (
    <svg aria-hidden="true" className="mx-auto size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M10.3 21a2 2 0 0 0 3.4 0" />
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
    </svg>
  );
}
