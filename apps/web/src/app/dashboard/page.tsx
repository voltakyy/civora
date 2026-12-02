"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, ClipboardList, HandHeart, Megaphone, PlusCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { ActionabilityBadge, Button, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ActionNetworkItem, AnalyticsOverview, Organization, Report } from "@/lib/types";

export default function DashboardOverviewPage() {
  const { user, memberships } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [pendingOrgs, setPendingOrgs] = useState<Organization[]>([]);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((r) => setAnalytics(r.data))
      .catch(() => {});
    apiFetch<Report[]>("/api/v1/reports?mine=true&limit=5")
      .then((r) => setMyReports(r.data))
      .catch(() => {});
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setActionItems(r.data.slice(0, 3)))
      .catch(() => {});
    if (user?.system_role === "admin") {
      apiFetch<Organization[]>("/api/v1/organizations?verification_status=pending")
        .then((r) => setPendingOrgs(r.data))
        .catch(() => {});
    }
  }, [user]);

  const kpis = analytics?.kpis;
  const verifiedOrgs = memberships.filter((m) => m.organization?.verification_status === "verified");

  return (
    <DashboardShell
      title={`Selamat datang, ${user?.full_name || ""}`}
      subtitle="Ringkasan aktivitas Anda dan kondisi ekosistem CIVORA saat ini."
      actions={
        <Link href="/dashboard/reports/new">
          <Button variant="primary" size="sm">
            <PlusCircle className="w-4 h-4" />
            Buat Laporan
          </Button>
        </Link>
      }
    >
      {/* Role Summary Banner */}
      <div className="civic-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
            Peran Aktif Anda
          </div>
          <div className="text-base font-bold text-[#153B50]">
            {user?.system_role === "admin"
              ? "Administrator Platform CIVORA"
              : verifiedOrgs.length > 0
              ? verifiedOrgs.map((m) => m.organization?.name).join(" · ")
              : "Warga & Relawan (Citizen)"}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/action-network">
            <Button variant="outline" size="sm">
              <HandHeart className="w-4 h-4 text-[#167D83]" />
              Action Network
            </Button>
          </Link>
          <Link href="/dashboard/voice">
            <Button variant="outline" size="sm">
              <Megaphone className="w-4 h-4 text-[#167D83]" />
              CIVORA Voice
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="civic-card p-4">
          <div className="text-xs text-[#586970]">Laporan Saya</div>
          <div className="text-2xl font-extrabold text-[#153B50] mt-1">{myReports.length}</div>
        </div>
        <div className="civic-card p-4">
          <div className="text-xs text-[#586970]">Peluang Action Network</div>
          <div className="text-2xl font-extrabold text-[#167D83] mt-1">{actionItems.length}</div>
        </div>
        <div className="civic-card p-4">
          <div className="text-xs text-[#586970]">Tingkat Penyelesaian Kota</div>
          <div className="text-2xl font-extrabold text-[#27845B] mt-1">
            {kpis ? `${kpis.resolution_rate_percent}%` : "—"}
          </div>
        </div>
        <div className="civic-card p-4">
          <div className="text-xs text-[#586970]">Total Jam Relawan</div>
          <div className="text-2xl font-extrabold text-[#153B50] mt-1">
            {kpis ? `${kpis.total_volunteer_hours}j` : "—"}
          </div>
        </div>
      </div>

      {user?.system_role === "admin" && pendingOrgs.length > 0 && (
        <div className="rounded-xl border border-[#E8A23A]/50 bg-[#FDF5E7] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#172D38]">
            <Building2 className="w-5 h-5 text-[#9A6212]" />
            <span>
              Ada <strong>{pendingOrgs.length} organisasi</strong> menunggu verifikasi administrator.
            </span>
          </div>
          <Link href="/dashboard/organizations">
            <Button size="sm" variant="secondary">
              Tinjau Sekarang
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Recent Reports */}
        <section className="civic-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#153B50] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#167D83]" />
              Laporan Terbaru Saya
            </h2>
            <Link href="/dashboard/reports" className="text-xs font-semibold text-[#167D83] hover:underline">
              Lihat semua
            </Link>
          </div>
          {myReports.length === 0 ? (
            <p className="text-sm text-[#586970]">
              Anda belum mengirim laporan. Gunakan tombol Buat Laporan untuk mulai berpartisipasi.
            </p>
          ) : (
            <div className="space-y-3">
              {myReports.map((rep) => (
                <Link
                  key={rep.id}
                  href={`/issues/${rep.id}`}
                  className="block rounded-xl border border-[#E2E9E6] p-3.5 hover:border-[#167D83] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#167D83] tabular-nums">
                      {rep.tracking_code}
                    </span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <div className="text-sm font-semibold text-[#172D38] line-clamp-1">
                    {rep.title}
                  </div>
                  <div className="text-xs text-[#7B8B92] mt-1">{formatDate(rep.created_at)}</div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Action Network Opportunities */}
        <section className="civic-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#153B50] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#27845B]" />
              Terbuka di Action Network
            </h2>
            <Link
              href="/dashboard/action-network"
              className="text-xs font-semibold text-[#167D83] hover:underline"
            >
              Kelola aksi
            </Link>
          </div>
          {actionItems.length === 0 ? (
            <p className="text-sm text-[#586970]">Belum ada isu komunitas terbuka saat ini.</p>
          ) : (
            <div className="space-y-3">
              {actionItems.map((item) => (
                <div
                  key={item.report.id}
                  className="rounded-xl border border-[#E2E9E6] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#167D83] tabular-nums">
                      {item.report.tracking_code}
                    </span>
                    <ActionabilityBadge actionability={item.report.actionability} />
                  </div>
                  <div className="text-sm font-semibold text-[#172D38] line-clamp-1">
                    {item.report.title}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#586970]">
                    <span className="truncate">{item.report.region?.name}</span>
                    <Link
                      href={`/issues/${item.report.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#153B50] hover:text-[#167D83]"
                    >
                      Buka <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
