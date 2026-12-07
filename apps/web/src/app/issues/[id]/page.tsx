"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  HandHeart,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsUp,
  User as UserIcon,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap } from "@/components/civora/CivicMap";
import { ReportTimeline } from "@/components/civora/ReportTimeline";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import {
  ActionabilityBadge,
  Button,
  KineticLink,
  SimulationBadge,
  StatusBadge,
  StudioSectionHead,
  UrgencyBadge,
} from "@/components/ui/primitives";
import { MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  Activity,
  ActivityImpactReport,
  Report,
  ReportComment,
  ReportMedia,
  ReportStatusLog,
} from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

interface ReportDetailData {
  report: Report;
  reporter_name: string;
  media: ReportMedia[];
  status_logs: ReportStatusLog[];
  comments: ReportComment[];
  linked_activities: (Activity & { impact_report?: ActivityImpactReport })[];
  user_supported: boolean;
}

export default function IssueDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, memberships } = useAuth();
  const [data, setData] = useState<ReportDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<{ url: string; caption?: string } | null>(null);

  const loadDetail = useCallback(async () => {
    if (!params?.id) return;
    setLoading(true);
    try {
      const res = await apiFetch<ReportDetailData>(`/api/v1/reports/${params.id}`);
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSupport = async () => {
    if (!user || !data) {
      window.location.href = "/login";
      return;
    }
    const res = await apiFetch<{ supported: boolean; support_count: number }>(
      `/api/v1/reports/${data.report.id}/support`,
      { method: "POST" }
    );
    setData({
      ...data,
      user_supported: res.data.supported,
      report: { ...data.report, support_count: res.data.support_count },
    });
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !data || !commentBody.trim()) return;
    setSubmitting(true);
    try {
      const verifiedOrg = memberships.find(
        (m) => m.organization?.verification_status === "verified"
      );
      await apiFetch(`/api/v1/reports/${data.report.id}/comments`, {
        method: "POST",
        body: JSON.stringify({
          body: commentBody.trim(),
          organization_id: verifiedOrg?.organization_id || null,
        }),
      });
      setCommentBody("");
      await loadDetail();
    } finally {
      setSubmitting(false);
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
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/issues"
            className="civic-studio-link gap-2 text-sm font-semibold text-[#1C2B24] min-h-10"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Peta &amp; Daftar Laporan</span>
          </Link>
        </div>

        <StudioSectionHead
          index="AUDIT"
          label="Rekam Akuntabilitas Laporan"
          meta={data?.report.tracking_code || "CVR-2027"}
        />

        {loading ? (
          <div className="py-12 text-center text-sm text-[#55685E]">
            Memuat detail akuntabilitas laporan...
          </div>
        ) : !data ? (
          <div className="py-12 text-center text-sm text-[#55685E]">
            Laporan tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 items-start">
            {/* Open Unboxed Editorial Narrative Column */}
            <div className="lg:col-span-8 space-y-9">
              <article className="space-y-6 pb-8 border-b border-[#DCE4DB]">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="shape-diagonal-tab bg-[#1C2B24] text-[#F28C38] px-3.5 py-1 text-xs font-bold tabular-nums">
                      {data.report.tracking_code}
                    </span>
                    <StatusBadge status={data.report.status} />
                    <ActionabilityBadge actionability={data.report.actionability} />
                    <SimulationBadge isSimulated={data.report.is_simulated} />
                  </div>
                  <UrgencyBadge urgency={data.report.urgency} />
                </div>

                <MaskedHeadline
                  immediate
                  text={data.report.title}
                  as="h1"
                  className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
                />

                <div className="flex flex-wrap items-center gap-5 text-xs text-[#55685E] py-3 border-y border-[#DCE4DB]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                    Pelapor: <strong className="text-[#1C2B24]">{data.reporter_name}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                    {data.report.address_text} ({data.report.region?.name})
                  </span>
                  <span className="tabular-nums">{formatDateTime(data.report.created_at)}</span>
                </div>

                <p className="text-base sm:text-lg text-[#1C2B24] leading-relaxed whitespace-pre-line">
                  {data.report.description}
                </p>

                {data.media && data.media.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    {data.media.map((m, idx) => (
                      <figure
                        key={m.id}
                        className={`overflow-hidden border border-[#DCE4DB] bg-white ${
                          idx % 2 === 0 ? "shape-arch-soft" : "shape-leaf"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ url: m.file_url, caption: m.caption })}
                          className="w-full block text-left group"
                          aria-label={`Perbesar foto: ${m.caption || "Dokumentasi"}`}
                        >
                          <img
                            src={m.file_url}
                            alt={m.caption || "Dokumentasi laporan"}
                            width={600}
                            height={240}
                            className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                        <figcaption className="px-5 py-3 text-xs text-[#55685E] flex items-center justify-between gap-2">
                          <span>{m.caption || "Foto dokumentasi"}</span>
                          <span className="uppercase font-bold text-[10px] text-[#1F6F54]">
                            {m.stage}
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant={data.user_supported ? "secondary" : "outline"}
                    onClick={handleSupport}
                    className="rounded-full transition-transform active:scale-95"
                  >
                    <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                    {data.user_supported ? "Didukung" : "Konfirmasi & Dukung"} (
                    <span className="tabular-nums">{data.report.support_count}</span>)
                  </Button>

                  {(data.report.actionability === "community_solvable" ||
                    data.report.actionability === "hybrid") &&
                    data.report.status !== "resolved" && (
                      <KineticLink
                        href={
                          hasVerifiedCommunity
                            ? `/dashboard/action-network?report_id=${data.report.id}`
                            : "/community"
                        }
                        label={
                          hasVerifiedCommunity
                            ? "Inisiasi Aksi Komunitas"
                            : "Lihat Peluang Action Network"
                        }
                        tone="primary"
                      />
                    )}
                </div>
              </article>

              {data.linked_activities && data.linked_activities.length > 0 && (
                <RevealStage variant="curtain" className="space-y-4">
                  <h2 className="text-xl font-extrabold text-[#1C2B24] flex items-center gap-2">
                    <HandHeart className="w-5 h-5 text-[#1F6F54]" aria-hidden="true" />
                    Aksi Kolaboratif Terkait (Action Network)
                  </h2>
                  {data.linked_activities.map((act) =>
                    act.impact_report ? (
                      <div key={act.id} className="shape-arch-soft bg-white p-5 border border-[#DCE4DB]">
                        <BeforeAfterCard impact={act.impact_report} activity={act} />
                      </div>
                    ) : (
                      <div
                        key={act.id}
                        className="shape-ticket p-6 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-[#1F6F54]">
                            {act.organization?.name}
                          </div>
                          <h3 className="text-base font-bold text-[#1C2B24]">{act.title}</h3>
                          <p className="text-xs text-[#55685E] tabular-nums">
                            {act.registered_count}/{act.volunteer_quota} relawan terdaftar ·{" "}
                            {act.location_name}
                          </p>
                        </div>
                        <KineticLink href="/community" label="Daftar Relawan" tone="primary" />
                      </div>
                    )
                  )}
                </RevealStage>
              )}

              <RevealStage variant="slide-up" className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1C2B24]">
                    Riwayat Status &amp; Audit Trail Transparansi
                  </h2>
                  <p className="text-xs sm:text-sm text-[#55685E]">
                    Setiap perpindahan status mencatat waktu, penanggung jawab, dan keterangan resmi.
                  </p>
                </div>
                <ReportTimeline logs={data.status_logs} />
              </RevealStage>

              <section className="pt-4 border-t border-[#DCE4DB] space-y-5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#1F6F54]" aria-hidden="true" />
                  <h2 className="text-lg font-extrabold text-[#1C2B24]">
                    Informasi Tambahan &amp; Diskusi ({data.comments.length})
                  </h2>
                </div>

                <div className="divide-y divide-[#DCE4DB] border-t border-[#DCE4DB]">
                  {data.comments.length === 0 ? (
                    <p className="py-5 text-sm text-[#55685E]">
                      Belum ada informasi tambahan dari warga maupun mitra.
                    </p>
                  ) : (
                    data.comments.map((cm) => (
                      <div
                        key={cm.id}
                        className={`py-4 px-3 space-y-1.5 ${
                          cm.is_official ? "bg-[#E9F5EE]/65" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-bold text-[#1C2B24]">
                            <span>{cm.user?.full_name || "Warga"}</span>
                            {cm.is_official && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C2B24] text-white px-2.5 py-0.5 text-[10px]">
                                <ShieldCheck className="w-3 h-3 text-[#F28C38]" aria-hidden="true" />
                                {cm.organization?.name || "Resmi"}
                              </span>
                            )}
                          </div>
                          <span className="text-[#55685E] tabular-nums">
                            {formatDateTime(cm.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[#1C2B24] leading-relaxed">{cm.body}</p>
                      </div>
                    ))
                  )}
                </div>

                {user ? (
                  <form onSubmit={handleAddComment} className="space-y-3 pt-2">
                    <label htmlFor="issue-comment" className="visually-hidden">
                      Tambahkan informasi kondisi lapangan
                    </label>
                    <textarea
                      id="issue-comment"
                      rows={3}
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder="Tambahkan informasi kondisi lapangan atau tanggapan..."
                      className="w-full shape-leaf border border-[#6D8276]/45 bg-white p-4 text-sm text-[#1C2B24]"
                    />
                    <Button type="submit" disabled={submitting || !commentBody.trim()} className="rounded-full">
                      <Send className="w-4 h-4" aria-hidden="true" />
                      {submitting ? "Mengirim..." : "Kirim Komentar"}
                    </Button>
                  </form>
                ) : (
                  <div className="shape-leaf bg-[#E9F5EE] p-4 text-xs text-[#1C2B24] flex items-center justify-between gap-3">
                    <span>Masuk untuk menambahkan informasi atau komentar lapangan.</span>
                    <Link href="/login" className="civic-studio-link font-bold text-[#1F6F54]">
                      Masuk
                    </Link>
                  </div>
                )}
              </section>
            </div>

            {/* Chamfered Dark Sticky Geospatial Sidecar */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="shape-leaf-flip bg-[#1C2B24] text-white p-6 space-y-4 shadow-[0_24px_60px_-28px_rgba(28,43,36,0.4)]">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">Titik Koordinat Laporan</h2>
                  <span className="rounded-full bg-[#F28C38] text-[#1C2B24] px-2.5 py-0.5 text-[11px] font-bold">
                    GPS Terpetakan
                  </span>
                </div>
                <div className="shape-chamfer overflow-hidden bg-white">
                  <CivicMap
                    center={[data.report.latitude, data.report.longitude]}
                    zoom={15}
                    heightClass="h-[250px]"
                    markers={[
                      {
                        id: data.report.id,
                        tracking_code: data.report.tracking_code,
                        title: data.report.title,
                        status: data.report.status,
                        latitude: data.report.latitude,
                        longitude: data.report.longitude,
                      },
                    ]}
                  />
                </div>
                <div className="text-xs text-[#CDE7D8] tabular-nums">
                  Lat: {data.report.latitude.toFixed(5)}, Lng: {data.report.longitude.toFixed(5)}
                </div>

                <div className="pt-4 border-t border-white/15 space-y-3 text-xs text-[#D8E6DD]">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#CDE7D8]/80">
                      Kategori
                    </span>
                    <strong className="text-sm text-white">
                      {data.report.category?.name || "Lingkungan & Fasilitas"}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#CDE7D8]/80">
                      Instansi Terkait
                    </span>
                    <strong className="text-sm text-white">
                      {data.report.assigned_org
                        ? data.report.assigned_org.name
                        : "Ditangani jalur komunitas / menunggu penerusan"}
                    </strong>
                  </div>
                </div>

                {data.report.status === "resolved" && (
                  <div className="rounded-2xl bg-[#1F6F54] p-3.5 flex items-start gap-2 text-xs text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#F28C38] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Laporan berstatus Selesai pada {formatDateTime(data.report.resolved_at)}.
                    </span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      <Modal
        open={Boolean(lightboxImg)}
        onClose={() => setLightboxImg(null)}
        title={lightboxImg?.caption || "Dokumentasi Lapangan"}
        maxWidth="max-w-3xl"
      >
        {lightboxImg && (
          <img
            src={lightboxImg.url}
            alt={lightboxImg.caption || "Dokumentasi laporan"}
            className="w-full max-h-[70vh] object-contain rounded-2xl"
          />
        )}
      </Modal>

      <Footer />
    </div>
  );
}
