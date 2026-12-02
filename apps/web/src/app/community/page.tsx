"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  HandHeart,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import {
  ActionabilityBadge,
  Button,
  EmptyState,
  SimulationBadge,
  SimulationBanner,
  StatusBadge,
} from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDateTime, ORG_TYPE_LABELS } from "@/lib/format";
import { ActionNetworkItem, Activity, Organization } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function CommunityPage() {
  const { user, memberships } = useAuth();
  const [tab, setTab] = useState<"network" | "activities" | "orgs">("network");
  const [networkItems, setNetworkItems] = useState<ActionNetworkItem[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setNetworkItems(r.data))
      .catch(() => {});
    apiFetch<Activity[]>("/api/v1/activities")
      .then((r) => setActivities(r.data))
      .catch(() => {});
    apiFetch<Organization[]>("/api/v1/organizations?verification_status=verified")
      .then((r) => setOrgs(r.data.filter((o) => o.type !== "authority")))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleVolunteer = async (activityId: string, isRegistered: boolean) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      if (isRegistered) {
        await apiFetch(`/api/v1/activities/${activityId}/register`, { method: "DELETE" });
        setFeedback("Pendaftaran relawan dibatalkan.");
      } else {
        await apiFetch(`/api/v1/activities/${activityId}/register`, {
          method: "POST",
          body: JSON.stringify({ note: "Siap berpartisipasi" }),
        });
        setFeedback("Berhasil mendaftar sebagai relawan kegiatan!");
      }
      await loadAll();
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : "Gagal memproses pendaftaran");
    }
  };

  const hasVerifiedCommunity = memberships.some(
    (m) =>
      m.organization?.verification_status === "verified" &&
      (m.organization.type === "community" || m.organization.type === "educational")
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
              Signature Innovation &amp; Module 4
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
              CIVORA Action Network &amp; Komunitas
            </h1>
            <p className="text-sm text-[#586970] max-w-2xl">
              Hubungkan permasalahan warga terverifikasi dengan kapasitas komunitas, kampus, dan
              relawan hingga terdokumentasi tuntas.
            </p>
          </div>
          <Link href="/dashboard/action-network">
            <Button variant="primary">
              <HandHeart className="w-4 h-4" />
              {hasVerifiedCommunity ? "Kelola Aksi Komunitas" : "Ruang Kerja Action Network"}
            </Button>
          </Link>
        </div>

        <SimulationBanner compact />

        {feedback && (
          <div className="rounded-xl border border-[#27845B]/40 bg-[#EAF6F0] px-4 py-3 text-sm text-[#172D38] flex items-center justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback(null)} className="text-xs font-semibold underline cursor-pointer">
              Tutup
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E2E9E6] pb-3">
          <button
            onClick={() => setTab("network")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === "network"
                ? "bg-[#153B50] text-white"
                : "bg-white border border-[#E2E9E6] text-[#586970] hover:text-[#153B50]"
            }`}
          >
            Action Network (Issue-to-Action) · {networkItems.length}
          </button>
          <button
            onClick={() => setTab("activities")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === "activities"
                ? "bg-[#153B50] text-white"
                : "bg-white border border-[#E2E9E6] text-[#586970] hover:text-[#153B50]"
            }`}
          >
            Kegiatan &amp; Relawan · {activities.length}
          </button>
          <button
            onClick={() => setTab("orgs")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === "orgs"
                ? "bg-[#153B50] text-white"
                : "bg-white border border-[#E2E9E6] text-[#586970] hover:text-[#153B50]"
            }`}
          >
            Direktori Komunitas &amp; Kampus · {orgs.length}
          </button>
        </div>

        {/* Tab 1: Action Network */}
        {tab === "network" && (
          <div className="space-y-4">
            {networkItems.length === 0 ? (
              <EmptyState
                title="Semua isu komunitas sedang berjalan atau tuntas"
                description="Laporan baru yang diverifikasi dengan kategori community_solvable atau hybrid akan tampil otomatis di sini."
              />
            ) : (
              networkItems.map((item) => (
                <div key={item.report.id} className="civic-shell-outer">
                  <div className="civic-shell-inner p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#167D83] tabular-nums">
                          {item.report.tracking_code}
                        </span>
                        <StatusBadge status={item.report.status} />
                        <ActionabilityBadge actionability={item.report.actionability} />
                        <SimulationBadge isSimulated={item.report.is_simulated} />
                      </div>
                      <Link href={`/issues/${item.report.id}`}>
                        <h2 className="text-xl font-bold text-[#172D38] hover:text-[#167D83]">
                          {item.report.title}
                        </h2>
                      </Link>
                      <p className="text-sm text-[#586970] leading-relaxed">
                        {item.report.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#586970]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#167D83]" />
                          {item.report.address_text}
                        </span>
                        <span>{item.report.region?.name}</span>
                      </div>
                    </div>

                    <div className="lg:col-span-5 rounded-xl bg-[#F4F6F2] border border-[#E2E9E6] p-4 space-y-3">
                      {item.linked_activities.length > 0 ? (
                        <>
                          <div className="text-xs font-bold uppercase tracking-wider text-[#27845B]">
                            Aksi Kolaboratif Berjalan
                          </div>
                          {item.linked_activities.map((act) => (
                            <div key={act.id} className="space-y-2">
                              <div className="text-sm font-bold text-[#172D38]">{act.title}</div>
                              <div className="text-xs text-[#586970]">
                                Oleh {act.organization?.name} · {act.registered_count}/
                                {act.volunteer_quota} relawan
                              </div>
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => setTab("activities")}
                              >
                                Gabung Relawan di Tab Kegiatan
                              </Button>
                            </div>
                          ))}
                        </>
                      ) : (
                        <>
                          <div className="text-xs font-bold uppercase tracking-wider text-[#153B50]">
                            Rekomendasi Mitra Komunitas
                          </div>
                          <div className="space-y-1.5">
                            {item.suggested_communities.map((org) => (
                              <div
                                key={org.id}
                                className="flex items-center gap-2 text-xs font-medium text-[#172D38]"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 text-[#167D83] shrink-0" />
                                {org.name}
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 flex flex-wrap gap-2">
                            <Link href={`/dashboard/action-network?report_id=${item.report.id}`}>
                              <Button size="sm" variant="primary">
                                Inisiasi Aksi Komunitas
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Button>
                            </Link>
                            <Link href={`/issues/${item.report.id}`}>
                              <Button size="sm" variant="outline">
                                Detail Isu
                              </Button>
                            </Link>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Activities */}
        {tab === "activities" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activities
                .filter((a) => a.status !== "completed")
                .map((act) => {
                  const pct = Math.min(
                    100,
                    Math.round((act.registered_count / Math.max(1, act.volunteer_quota)) * 100)
                  );
                  const isReg = Boolean(act.my_registration_status);
                  return (
                    <div key={act.id} className="civic-card p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#167D83]">
                            {act.organization?.name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <SimulationBadge isSimulated={act.is_simulated} />
                            <span className="rounded-full bg-[#EAF6F0] text-[#27845B] px-2.5 py-0.5 text-xs font-semibold">
                              Terbuka
                            </span>
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-[#172D38]">{act.title}</h3>
                        <p className="text-sm text-[#586970] leading-relaxed">{act.description}</p>

                        {act.linked_report && (
                          <Link
                            href={`/issues/${act.linked_report.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F4F1] px-3 py-1.5 text-xs font-semibold text-[#153B50]"
                          >
                            Menjawab Laporan {act.linked_report.tracking_code}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        <div className="space-y-1.5 text-xs text-[#586970] pt-1">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#167D83]" />
                            {formatDateTime(act.start_at)}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#167D83]" />
                            {act.location_name}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#E2E9E6]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-medium text-[#172D38] tabular-nums">
                            <span>Kuota Relawan</span>
                            <span>
                              {act.registered_count} / {act.volunteer_quota} terisi
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#E2E9E6] overflow-hidden">
                            <div
                              className="h-full bg-[#167D83] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <Button
                          variant={isReg ? "outline" : "primary"}
                          className="w-full"
                          onClick={() => handleVolunteer(act.id, isReg)}
                        >
                          {isReg ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#27845B]" />
                              Terdaftar (Batalkan)
                            </>
                          ) : (
                            <>
                              <Users className="w-4 h-4" />
                              Daftar Jadi Relawan
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>

            {activities.some((a) => a.impact_report) && (
              <div className="space-y-4 pt-4">
                <h2 className="text-xl font-bold text-[#153B50]">
                  Kegiatan Selesai &amp; Laporan Dampak
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {activities
                    .filter((a) => a.impact_report)
                    .map((act) => (
                      <BeforeAfterCard
                        key={act.id}
                        impact={act.impact_report!}
                        activity={act}
                        linkedReport={act.linked_report}
                      />
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Organizations */}
        {tab === "orgs" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {orgs.map((org) => (
              <div key={org.id} className="civic-card p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4F1] text-[#153B50] px-2.5 py-0.5 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#167D83]" />
                    Terverifikasi
                  </span>
                  <SimulationBadge isSimulated={org.is_simulated} />
                </div>
                <div className="flex items-center gap-2 text-xs text-[#167D83] font-semibold">
                  <Building2 className="w-3.5 h-3.5" />
                  {ORG_TYPE_LABELS[org.type] || org.type}
                </div>
                <h3 className="text-lg font-bold text-[#172D38]">{org.name}</h3>
                <p className="text-sm text-[#586970] leading-relaxed">{org.description}</p>
                <div className="text-xs text-[#7B8B92] pt-2 border-t border-[#E2E9E6]">
                  Wilayah: {org.region?.name || "Kota Semarang"}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
