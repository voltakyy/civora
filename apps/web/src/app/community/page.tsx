"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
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
  KineticLink,
  SimulationBadge,
  SimulationBanner,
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
      >
        <StudioSectionHead
          index="M4"
          label="CIVORA Action Network · Mobilisasi"
          meta={`${networkItems.length} Antrean · ${activities.length} Aksi`}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <MaskedHeadline
              immediate
              text="CIVORA Action Network & Komunitas"
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              Jembatan langsung antara laporan warga terverifikasi dengan pas aksi komunitas,
              kampus, dan relawan hingga dampak lapangan terdokumentasi tuntas.
            </p>
          </div>
          <KineticLink
            href="/dashboard/action-network"
            label={hasVerifiedCommunity ? "Kelola Aksi Komunitas" : "Ruang Kerja Action Network"}
            tone="primary"
            size="lg"
          />
        </div>

        <SimulationBanner compact />

        {feedback && (
          <div className="shape-leaf-flip border border-[#1F6F54]/30 bg-[#E9F5EE] px-5 py-3.5 text-sm text-[#1C2B24] flex items-center justify-between gap-3 civic-page-mount">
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

        {/* Skewed Architectural Switcher Rail */}
        <div
          role="tablist"
          aria-label="Kategori ruang Action Network"
          className="flex flex-wrap items-center gap-2 border-b border-[#DCE4DB] pb-4"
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
                className={`shape-diagonal-tab px-5 min-h-11 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#1C2B24] text-[#F28C38] font-bold shadow-xs"
                    : "bg-white text-[#43544B] hover:text-[#1C2B24] hover:bg-[#E9F5EE]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Unboxed Ruled Briefing + Chamfered Mobilization Stub */}
        {tab === "network" && (
          <div className="civic-page-mount space-y-6">
            {networkItems.length === 0 ? (
              <EmptyState
                title="Semua isu komunitas sedang berjalan atau tuntas"
                description="Laporan baru yang diverifikasi sebagai Aksi Komunitas atau Kolaborasi Hybrid akan muncul otomatis di sini."
              />
            ) : (
              <div className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
                {networkItems.map((item, idx) => (
                  <RevealStage key={item.report.id} variant="slide-up" delayMs={idx * 60}>
                    <article className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                      <div className="lg:col-span-7 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="shape-diagonal-tab bg-[#1F6F54] px-3 py-0.5 text-xs font-bold text-white tabular-nums">
                            {item.report.tracking_code}
                          </span>
                          <StatusBadge status={item.report.status} />
                          <ActionabilityBadge actionability={item.report.actionability} />
                          <SimulationBadge isSimulated={item.report.is_simulated} />
                        </div>
                        <Link href={`/issues/${item.report.id}`}>
                          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C2B24] hover:text-[#1F6F54] transition-colors">
                            {item.report.title}
                          </h2>
                        </Link>
                        <p className="text-sm text-[#43544B] leading-relaxed">
                          {item.report.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#55685E]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                            {item.report.address_text}
                          </span>
                          <span>{item.report.region?.name}</span>
                        </div>
                      </div>

                      <div className="lg:col-span-5">
                        <div className="shape-chamfer bg-[#1C2B24] text-white p-6 space-y-3.5">
                          {item.linked_activities.length > 0 ? (
                            <>
                              <div className="text-xs font-bold uppercase tracking-wider text-[#F28C38]">
                                Aksi Kolaboratif Berjalan
                              </div>
                              {item.linked_activities.map((act) => (
                                <div key={act.id} className="space-y-3">
                                  <div className="text-base font-bold text-white">{act.title}</div>
                                  <div className="text-xs text-[#CDE7D8] tabular-nums">
                                    Oleh {act.organization?.name} · {act.registered_count}/
                                    {act.volunteer_quota} relawan
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="accent"
                                    onClick={() => setTab("activities")}
                                    className="rounded-full"
                                  >
                                    Ambil Pas Relawan di Tab Aksi
                                  </Button>
                                </div>
                              ))}
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-bold uppercase tracking-wider text-[#F28C38]">
                                Rekomendasi Mitra Komunitas
                              </div>
                              <div className="space-y-1.5">
                                {item.suggested_communities.map((org) => (
                                  <div
                                    key={org.id}
                                    className="flex items-center gap-2 text-xs font-medium text-[#D8E6DD]"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5 text-[#CDE7D8] shrink-0" aria-hidden="true" />
                                    {org.name}
                                  </div>
                                ))}
                              </div>
                              <div className="pt-2 flex flex-wrap gap-2">
                                <Link
                                  href={`/dashboard/action-network?report_id=${item.report.id}`}
                                  className="inline-flex items-center gap-1.5 min-h-9 px-3.5 rounded-full bg-[#F28C38] text-[#1C2B24] hover:bg-[#E07B28] text-xs font-bold"
                                >
                                  <span>Inisiasi Aksi Komunitas</span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                                <Link
                                  href={`/issues/${item.report.id}`}
                                  className="inline-flex items-center min-h-9 px-3.5 rounded-full border border-white/25 text-white hover:bg-white/10 text-xs font-semibold"
                                >
                                  Detail Isu
                                </Link>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  </RevealStage>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Perforated Volunteer Pass Tickets (.shape-ticket) + Arch Proof Section */}
        {tab === "activities" && (
          <div className="civic-page-mount space-y-10">
            <div className="space-y-6">
              {activities
                .filter((a) => a.status !== "completed")
                .map((act, idx) => {
                  const isReg = Boolean(act.my_registration_status);
                  return (
                    <RevealStage key={act.id} variant="slide-up" delayMs={idx * 70}>
                      <article className="shape-ticket grid grid-cols-1 md:grid-cols-12 overflow-visible transition-transform duration-300 hover:-translate-y-1">
                        {/* Main Ticket Body */}
                        <div className="md:col-span-8 p-6 sm:p-8 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1F6F54]">
                              {act.organization?.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <SimulationBadge isSimulated={act.is_simulated} />
                              <span className="rounded-full bg-[#E9F5EE] text-[#1F6F54] px-3 py-0.5 text-xs font-bold">
                                Terbuka
                              </span>
                            </div>
                          </div>

                          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C2B24]">
                            {act.title}
                          </h2>
                          <p className="text-sm text-[#43544B] leading-relaxed">{act.description}</p>

                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#55685E] pt-1">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                              {formatDateTime(act.start_at)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                              {act.location_name}
                            </span>
                            {act.linked_report && (
                              <Link
                                href={`/issues/${act.linked_report.id}`}
                                className="inline-flex items-center gap-1 font-bold text-[#1F6F54] hover:underline"
                              >
                                Laporan {act.linked_report.tracking_code}
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Perforated Right Stub with Circular Progress Ring */}
                        <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-[#DCE4DB] p-6 sm:p-8 flex flex-col justify-between gap-5 bg-[#FAF8F3]/65 rounded-b-[1.5rem] md:rounded-bl-none md:rounded-r-[1.5rem]">
                          <div className="flex items-center gap-4">
                            <SeatRing registered={act.registered_count} quota={act.volunteer_quota} />
                            <div>
                              <div className="text-xs font-semibold text-[#55685E]">Kursi Relawan</div>
                              <div className="text-xl font-extrabold text-[#1C2B24] tabular-nums">
                                <CountUpValue value={act.registered_count} /> / {act.volunteer_quota}
                              </div>
                            </div>
                          </div>

                          <Button
                            variant={isReg ? "outline" : "primary"}
                            className="w-full rounded-full"
                            onClick={() => handleVolunteer(act.id, isReg)}
                          >
                            {isReg ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
                                Terdaftar (Batalkan)
                              </>
                            ) : (
                              <>
                                <Users className="w-4 h-4" aria-hidden="true" />
                                Ambil Pas Relawan
                              </>
                            )}
                          </Button>
                        </div>
                      </article>
                    </RevealStage>
                  );
                })}
            </div>

            {activities.some((a) => a.impact_report) && (
              <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-extrabold text-[#1C2B24]">
                  Galeri Arch Kegiatan Selesai &amp; Bukti Dampak
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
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
                delayMs={idx * 70}
                className="min-w-[82vw] sm:min-w-[340px] lg:min-w-0 snap-center"
              >
                <div className="shape-arch-soft bg-white border border-[#DCE4DB] p-7 pt-9 space-y-4 h-full flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#1F6F54]">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F5EE] text-[#1F6F54] px-3 py-0.5 text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Terverifikasi
                      </span>
                      <SimulationBadge isSimulated={org.is_simulated} />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#1F6F54] font-semibold pt-1">
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {ORG_TYPE_LABELS[org.type] || org.type}
                    </div>
                    <h2 className="text-xl font-extrabold text-[#1C2B24]">{org.name}</h2>
                    <p className="text-sm text-[#43544B] leading-relaxed">{org.description}</p>
                  </div>
                  <div className="text-xs text-[#55685E] pt-3 border-t border-[#DCE4DB]">
                    Wilayah: {org.region?.name || "Kota Semarang"}
                  </div>
                </div>
              </RevealStage>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
