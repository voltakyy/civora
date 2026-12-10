"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { WorkspaceOrPublicShell } from "@/components/civora/WorkspaceOrPublicShell";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import { CivicActivityCard } from "@/components/civora/CivicActivityCard";
import { CivicReportCard } from "@/components/civora/CivicReportCard";
import {
  ActionabilityBadge,
  Button,
  EmptyState,
  KineticLink,
  SimulationBadge,
  StatusBadge,
  StudioSectionHead,
} from "@/components/ui/primitives";
import { CountUpValue, MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { apiFetch } from "@/lib/api";
import { formatDateTime, ORG_TYPE_LABELS } from "@/lib/format";
import { ActionNetworkItem, Activity, Organization } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

function SeatRing({ registered, quota }: { registered: number; quota: number }) {
  const ratio = Math.min(1, registered / Math.max(1, quota));
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c - ratio * c;
  return (
    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 60 60" className="w-16 h-16 -rotate-90" aria-hidden="true">
        <circle cx="30" cy="30" r={r} fill="none" stroke="#DCE4DB" strokeWidth="5" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="#1F6F54"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-[#1C2B24] tabular-nums">
        {Math.round(ratio * 100)}%
      </span>
    </div>
  );
}

export default function CommunityPage() {
  const router = useRouter();
  const { user, memberships, roleMeta, can } = useAuth();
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
      router.push("/login");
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
        setFeedback("Berhasil mendaftar sebagai relawan kegiatan.");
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
    <WorkspaceOrPublicShell
      title="CIVORA Action Network & Komunitas"
      subtitle="Adopsi laporan terverifikasi, daftar relawan, dan pantau bukti aksi komunitas Semarang."
    >
      <div className="space-y-6">
        <StudioSectionHead
          label="Kota Semarang · Kolaborasi Warga & Kampus"
          meta={`${networkItems.length} Antrean · ${activities.length} Aksi`}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <MaskedHeadline
              immediate
              text="CIVORA Action Network & Komunitas"
              as="h1"
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-xs sm:text-sm text-[#43544B]">
              Adopsi laporan terverifikasi, daftar relawan, dan pantau bukti aksi komunitas Semarang.
            </p>
          </div>
          <KineticLink
            href="/dashboard/action-network"
            label={hasVerifiedCommunity ? "Kelola Aksi" : "Ruang Kerja Aksi"}
            tone="primary"
            size="lg"
          />
        </div>

        {feedback && (
          <div className="shape-leaf-flip border border-[#1F6F54]/30 bg-[#E9F5EE] px-4 py-3 text-xs sm:text-sm text-[#1C2B24] flex items-center justify-between gap-3 civic-page-mount">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-bold text-[#1F6F54] underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Editorial Underline Tab Rail */}
        <div
          role="tablist"
          aria-label="Kategori ruang Action Network"
          className="flex flex-wrap items-center gap-6 border-b border-[#DCE4DB]"
        >
          {[
            { id: "network" as const, label: `Isu Terbuka · ${networkItems.length}` },
            { id: "activities" as const, label: `Pas Kegiatan & Relawan · ${activities.length}` },
            { id: "orgs" as const, label: `Mitra Komunitas & Kampus · ${orgs.length}` },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`border-b-2 px-1 py-3 text-xs sm:text-sm transition-colors ${
                  active
                    ? "border-[#1F6F54] text-[#1C2B24] font-bold"
                    : "border-transparent text-[#55685E] hover:text-[#1C2B24] font-semibold"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Unboxed Ruled Briefing + Chamfered Mobilization Stub */}
        {tab === "network" && (
          <div className="civic-page-mount space-y-5">
            {networkItems.length === 0 ? (
              <EmptyState
                title="Semua isu komunitas sedang berjalan atau tuntas"
                description="Laporan baru berstatus Aksi Komunitas atau Hybrid akan tampil otomatis."
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {networkItems.map((item) => (
                  <CivicReportCard
                    key={item.report.id}
                    report={item.report}
                    showThumbnail={false}
                    extraActions={
                      item.linked_activities.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setTab("activities")}
                          className="px-3 py-1.5 rounded-full border border-[#CBD5E1] bg-white text-xs font-semibold text-[#163A70] hover:border-[#163A70]"
                        >
                          Lihat Aksi
                        </button>
                      ) : can("manageCampaigns") ? (
                        <Link
                          href={`/dashboard/action-network?report_id=${item.report.id}`}
                          className="px-3 py-1.5 rounded-full border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F6D5C] hover:border-[#0F6D5C]"
                        >
                          Inisiasi Aksi
                        </Link>
                      ) : undefined
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Calendar-Rail Activity Cards + Before/After Section */}
        {tab === "activities" && (
          <div className="civic-page-mount space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activities
                .filter((a) => a.status !== "completed")
                .map((act) => (
                  <CivicActivityCard
                    key={act.id}
                    activity={act}
                    canJoin={can("joinVolunteer") || !user}
                    onJoinToggle={handleVolunteer}
                    roleLabel={roleMeta.title}
                  />
                ))}
            </div>

            {activities.some((a) => a.impact_report) && (
              <div className="space-y-5 pt-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C2B24]">
                  Dokumentasi Before / After Selesai
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {activities
                    .filter((a) => a.impact_report)
                    .map((act) => (
                      <div key={act.id} className="shape-arch-soft bg-white p-4 border border-[#DCE4DB]">
                        <BeforeAfterCard
                          impact={act.impact_report!}
                          activity={act}
                          linkedReport={act.linked_report}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Asymmetric Arch Organization Directory */}
        {tab === "orgs" && (
          <div className="civic-page-mount flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-3 lg:overflow-visible">
            {orgs.map((org, idx) => (
              <RevealStage
                key={org.id}
                variant="arch-unfold"
                delayMs={idx * 65}
                className="min-w-[82vw] sm:min-w-[340px] lg:min-w-0 snap-center"
              >
                <div className="shape-arch-soft bg-white border border-[#DCE4DB] p-6 pt-8 space-y-3 h-full flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#1F6F54]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="shape-badge-leaf inline-flex items-center gap-1 bg-[#E9F5EE] border border-[#1F6F54]/25 text-[#1F6F54] px-3 py-0.5 text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Terverifikasi
                      </span>
                      <SimulationBadge isSimulated={org.is_simulated} />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#1F6F54] font-semibold">
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {ORG_TYPE_LABELS[org.type] || org.type}
                    </div>
                    <h2 className="text-lg font-extrabold text-[#1C2B24]">{org.name}</h2>
                    <p className="text-xs sm:text-sm text-[#43544B] line-clamp-2 leading-relaxed">{org.description}</p>
                  </div>
                  <div className="text-xs text-[#55685E] pt-3 border-t border-[#DCE4DB]">
                    Wilayah: {org.region?.name || "Kota Semarang"}
                  </div>
                </div>
              </RevealStage>
            ))}
          </div>
        )}
      </div>
    </WorkspaceOrPublicShell>
  );
}
