"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, EmptyState } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { NotificationItem } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function NotificationsPage() {
  const { refreshSession } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    const res = await apiFetch<NotificationItem[]>("/api/v1/notifications");
    setItems(res.data);
  }, []);

  useEffect(() => {
    loadNotifications().catch(() => {});
  }, [loadNotifications]);

  const markRead = async (id: string) => {
    await apiFetch(`/api/v1/notifications/${id}/read`, { method: "PATCH" });
    await loadNotifications();
    await refreshSession();
  };

  return (
    <DashboardShell
      title="Pusat Notifikasi"
      subtitle="Pembaruan status laporan, peluang Action Network, dan verifikasi organisasi."
      actions={
        items.some((i) => !i.read_at) && (
          <Button size="sm" variant="outline" onClick={() => markRead("all")} className="rounded-full">
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            Tandai Semua Dibaca
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" aria-hidden="true" />}
          title="Belum ada notifikasi"
          description="Aktivitas terbaru terkait laporan dan kegiatan Anda akan muncul di sini."
        />
      ) : (
        <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
          {items.map((n) => {
            const unread = !n.read_at;
            return (
              <li
                key={n.id}
                data-active={unread ? "true" : "false"}
                className={`civic-ruled-row py-5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  unread ? "bg-[#E9F5EE]/50" : ""
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    {unread && (
                      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                        <span className="civic-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#F28C38]" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F28C38]" />
                      </span>
                    )}
                    <h2 className="text-sm sm:text-base font-extrabold text-[#1C2B24]">{n.title}</h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#43544B]">{n.body}</p>
                  <div className="text-xs text-[#55685E] tabular-nums">
                    {formatDateTime(n.created_at)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.reference_type === "report" && n.reference_id && (
                    <Link href={`/issues/${n.reference_id}`}>
                      <Button size="sm" variant="outline" className="rounded-full">
                        Buka Laporan
                      </Button>
                    </Link>
                  )}
                  {unread && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markRead(n.id)}
                      className="rounded-full"
                    >
                      Tandai Dibaca
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardShell>
  );
}
