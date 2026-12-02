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
          <Button size="sm" variant="outline" onClick={() => markRead("all")}>
            <CheckCheck className="w-4 h-4" />
            Tandai Semua Dibaca
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" />}
          title="Belum ada notifikasi"
          description="Aktivitas terbaru terkait laporan dan kegiatan Anda akan muncul di sini."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => {
            const unread = !n.read_at;
            return (
              <div
                key={n.id}
                className={`civic-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  unread ? "border-[#167D83] bg-[#E8F4F1]/40" : ""
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {unread && <span className="w-2 h-2 rounded-full bg-[#167D83]" />}
                    <h3 className="text-sm font-bold text-[#172D38]">{n.title}</h3>
                  </div>
                  <p className="text-xs text-[#586970]">{n.body}</p>
                  <div className="text-[11px] text-[#7B8B92] tabular-nums">
                    {formatDateTime(n.created_at)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.reference_type === "report" && n.reference_id && (
                    <Link href={`/issues/${n.reference_id}`}>
                      <Button size="sm" variant="outline">
                        Buka Laporan
                      </Button>
                    </Link>
                  )}
                  {unread && (
                    <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>
                      Tandai Dibaca
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
