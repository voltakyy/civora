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
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >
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
              <div className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
                {networkItems.map((item, idx) => (
                  <RevealStage key={item.report.id} variant="slide-up" delayMs={idx * 55}>
                    <article className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-7 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-xs font-semibold tabular-nums">
                            {item.report.tracking_code}
                          </span>
                          <StatusBadge status={item.report.status} />
                          <ActionabilityBadge actionability={item.report.actionability} />
                          <SimulationBadge isSimulated={item.report.is_simulated} />
                        </div>
                        <Link href={`/issues/${item.report.id}`}>
                          <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B24] hover:text-[#1F6F54] transition-colors">
                            {item.report.title}
                          </h2>
                        </Link>
                        <p className="text-xs sm:text-sm text-[#43544B] line-clamp-2">
                          {item.report.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#55685E]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                            {item.report.address_text}
                          </span>
                          <span>{item.report.region?.name}</span>
                        </div>
                      </div>

                      <div className="lg:col-span-5">
                        <div className="shape-chamfer bg-[#1C2B24] text-white p-5 space-y-3">
                          {item.linked_activities.length > 0 ? (
                            <>
                              <div className="text-xs font-bold uppercase tracking-wider text-[#CDE7D8]">
                                Aksi Berjalan
                              </div>
                              {item.linked_activities.map((act) => (
                                <div key={act.id} className="space-y-2.5">
                                  <div className="text-sm sm:text-base font-bold text-white">{act.title}</div>
                                  <div className="text-xs text-[#CDE7D8] tabular-nums">
                                    {act.organization?.name} · {act.registered_count}/
                                    {act.volunteer_quota} relawan
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={() => setTab("activities")}
                                  >
                                    Ambil Pas Relawan
                                  </Button>
                                </div>
                              ))}
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-bold uppercase tracking-wider text-[#CDE7D8]">
                                Mitra Disarankan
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
                              <div className="pt-1 flex flex-wrap items-center gap-4">
                                <Link
                                  href={`/dashboard/action-network?report_id=${item.report.id}`}
                                  className="shape-stepped-tab border-transparent inline-flex items-center gap-1.5 min-h-9 px-3.5 bg-[#1F6F54] text-white hover:bg-[#175741] text-xs font-bold"
                                >
                                  <span>Inisiasi Aksi</span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                                <Link
                                  href={`/issues/${item.report.id}`}
                                  className="text-xs font-semibold text-[#CDE7D8] hover:text-white underline-offset-4 hover:underline"
                                >
                                  Lihat Detail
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
          <div className="civic-page-mount space-y-8">
            <div className="space-y-5">
              {activities
                .filter((a) => a.status !== "completed")
                .map((act, idx) => {
                  const isReg = Boolean(act.my_registration_status);
                  return (
                    <RevealStage key={act.id} variant="slide-up" delayMs={idx * 65}>
                      <article className="shape-ticket grid grid-cols-1 md:grid-cols-12 overflow-visible transition-transform duration-300 hover:-translate-y-1">
                        {/* Main Ticket Body */}
                        <div className="md:col-span-8 p-5 sm:p-6 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1F6F54]">
                              {act.organization?.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <SimulationBadge isSimulated={act.is_simulated} />
                              <span className="shape-badge-leaf bg-[#E9F5EE] border border-[#1F6F54]/25 text-[#1F6F54] px-3 py-0.5 text-xs font-bold">
                                Terbuka
                              </span>
                            </div>
                          </div>

                          <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B24]">
                            {act.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#43544B] line-clamp-2 leading-relaxed">{act.description}</p>

                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#55685E] pt-0.5">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                              {formatDateTime(act.start_at)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                              {act.location_name}
                            </span>
                            {act.linked_report && (
                              <Link
                                href={`/issues/${act.linked_report.id}`}
                                className="inline-flex items-center gap-1 font-bold text-[#1F6F54] hover:underline"
                              >
                                {act.linked_report.tracking_code}
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Perforated Right Stub with Circular Progress Ring */}
                        <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-[#DCE4DB] p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[#FAF8F3]/65 rounded-b-[1.5rem] md:rounded-bl-none md:rounded-r-[1.5rem]">
                          <div className="flex items-center gap-4">
                            <SeatRing registered={act.registered_count} quota={act.volunteer_quota} />
                            <div>
                              <div className="text-xs font-semibold text-[#55685E]">Kursi Relawan</div>
                              <div className="text-xl font-extrabold text-[#1C2B24] tabular-nums">
                                <CountUpValue value={act.registered_count} /> / {act.volunteer_quota}
                              </div>
                            </div>
                          </div>

                          {can("joinVolunteer") || !user ? (
                            <Button
                              variant={isReg ? "outline" : "primary"}
                              className="w-full"
                              onClick={() => handleVolunteer(act.id, isReg)}
                            >
                              {isReg ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4 text-[#0F6D5C]" aria-hidden="true" />
                                  Terdaftar (Batalkan)
                                </>
                              ) : (
                                <>
                                  <Users className="w-4 h-4" aria-hidden="true" />
                                  Ikut Relawan
                                </>
                              )}
                            </Button>
                          ) : (
                            <div className="text-center text-xs text-[#667085] font-medium py-2 border border-[#E2E8F0] rounded-[10px] bg-white">
                              Pemantauan Kuota &middot; {roleMeta.title}
                            </div>
                          )}
                        </div>
                      </article>
                    </RevealStage>
                  );
                })}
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
      </main>

      <Footer />
    </div>
  );
}
