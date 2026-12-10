"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import { WorkspaceOrPublicShell } from "@/components/civora/WorkspaceOrPublicShell";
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
import { apiFetch, withBasePath } from "@/lib/api";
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

export function IssueDetailClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, memberships, can } = useAuth();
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
      router.push(`/login?next=${encodeURIComponent(`/issues/${params?.id || ""}`)}`);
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
    <WorkspaceOrPublicShell
      title={data?.report.title || "Detail Laporan Warga"}
      subtitle={
        data
          ? `${data.report.tracking_code} · ${data.report.address_text}`
          : "Rekam akuntabilitas dan tindak lanjut laporan Kota Semarang."
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/issues"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#163A70] hover:text-[#0F2442]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Peta &amp; Daftar Laporan</span>
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#64748B]">
            Memuat detail akuntabilitas laporan...
          </div>
        ) : !data ? (
          <div className="py-12 text-center text-sm text-[#64748B]">
            Laporan tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              <article className="space-y-5 pb-7 border-b border-[#E8EDF3]">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                      {data.report.tracking_code}
                    </span>
                    <span className="text-[#CBD5E1]" aria-hidden="true">&middot;</span>
                    <StatusBadge status={data.report.status} />
                    <ActionabilityBadge actionability={data.report.actionability} />
                    <SimulationBadge isSimulated={data.report.is_simulated} />
                  </div>
                  <UrgencyBadge
                    urgency={data.report.urgency}
                    resolved={data.report.status === "resolved" || data.report.status === "rejected"}
                  />
                </div>

                <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F172A] leading-[1.14]">
                  {data.report.title}
                </h1>

                <div className="flex flex-wrap items-center gap-5 text-xs text-[#64748B] py-3 border-y border-[#E8EDF3]">
                  <span className="inline-flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
                    Pelapor: <strong className="text-[#0F172A]">{data.reporter_name}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
                    {data.report.address_text} ({data.report.region?.name})
                  </span>
                  <span className="tabular-nums">{formatDateTime(data.report.created_at)}</span>
                </div>

                <p className="text-sm sm:text-base text-[#334155] leading-relaxed whitespace-pre-line">
                  {data.report.description}
                </p>

                {data.media && data.media.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {data.media.map((m) => (
                      <figure
                        key={m.id}
                        className="overflow-hidden rounded-[12px] border border-[#E8EDF3] bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ url: withBasePath(m.file_url), caption: m.caption })}
                          className="w-full block text-left group"
                          aria-label={`Perbesar foto: ${m.caption || "Dokumentasi"}`}
                        >
                          <img
                            src={withBasePath(m.file_url)}
                            alt={m.caption || "Dokumentasi laporan"}
                            width={600}
                            height={240}
                            className="w-full h-52 object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </button>
                        <figcaption className="px-4 py-2.5 text-xs text-[#64748B] flex items-center justify-between gap-2">
                          <span>{m.caption || "Foto dokumentasi"}</span>
                          <span className="uppercase font-semibold text-[10px] text-[#163A70]">
                            {m.stage}
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  {(can("voteProposal") || !user) && (
                    <Button
                      variant={data.user_supported ? "secondary" : "outline"}
                      onClick={handleSupport}
                    >
                      <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                      {data.user_supported ? "Didukung" : "Konfirmasi & Dukung"} (
                      <span className="tabular-nums">{data.report.support_count}</span>)
                    </Button>
                  )}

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
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-[#0F172A] flex items-center gap-2">
                    <HandHeart className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
                    Aksi Kolaboratif Terkait (Action Network)
                  </h2>
                  {data.linked_activities.map((act) =>
                    act.impact_report ? (
                      <BeforeAfterCard key={act.id} impact={act.impact_report} activity={act} />
                    ) : (
                      <div
                        key={act.id}
                        className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#163A70]">
                            {act.organization?.name}
                          </div>
                          <h3 className="text-base font-semibold text-[#0F172A]">{act.title}</h3>
                          <p className="text-xs text-[#64748B] tabular-nums">
                            {act.registered_count}/{act.volunteer_quota} relawan terdaftar &middot;{" "}
                            {act.location_name}
                          </p>
                        </div>
                        <KineticLink href="/community" label="Daftar Relawan" tone="primary" />
                      </div>
                    )
                  )}
                </div>
              )}

              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-[#0F172A]">
                  Riwayat Status &amp; Audit Trail
                </h2>
                <ReportTimeline logs={data.status_logs} />
              </div>

              <section className="pt-4 border-t border-[#E8EDF3] space-y-5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
                  <h2 className="text-lg font-semibold text-[#0F172A]">
                    Informasi Tambahan &amp; Diskusi ({data.comments.length})
                  </h2>
                </div>

                <div className="divide-y divide-[#F1F5F9] rounded-[12px] bg-white border border-[#E8EDF3]">
                  {data.comments.length === 0 ? (
                    <p className="p-5 text-sm text-[#64748B]">
                      Belum ada informasi tambahan dari warga maupun mitra.
                    </p>
                  ) : (
                    data.comments.map((cm) => (
                      <div
                        key={cm.id}
                        className={`p-4 space-y-1.5 ${
                          cm.is_official ? "bg-[#F8FAFC]" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                            <span>{cm.user?.full_name || "Warga"}</span>
                            {cm.is_official && (
                              <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#EEF3FA] text-[#163A70] px-2 py-0.5 text-[11px] font-semibold">
                                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                                {cm.organization?.name || "Resmi"}
                              </span>
                            )}
                          </div>
                          <span className="text-[#64748B] tabular-nums">
                            {formatDateTime(cm.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[#334155] leading-relaxed">{cm.body}</p>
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
                      className="w-full rounded-[10px] border border-[#CBD5E1] bg-white p-3.5 text-sm text-[#0F172A]"
                    />
                    <Button type="submit" disabled={submitting || !commentBody.trim()}>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      {submitting ? "Mengirim..." : "Kirim Komentar"}
                    </Button>
                  </form>
                ) : (
                  <div className="rounded-[10px] bg-white border border-[#E8EDF3] p-4 text-xs text-[#475467] flex items-center justify-between gap-3">
                    <span>Masuk untuk menambahkan informasi atau komentar lapangan.</span>
                    <Link href="/login" className="font-semibold text-[#163A70] hover:underline">
                      Masuk
                    </Link>
                  </div>
                )}
              </section>
            </div>

            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="rounded-[14px] bg-white border border-[#E8EDF3] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#0F172A]">Titik Koordinat Laporan</h2>
                  <span className="text-xs font-medium text-[#0F6D5C]">
                    GPS Terpetakan
                  </span>
                </div>
                <div className="rounded-[10px] overflow-hidden border border-[#E8EDF3]">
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
                <div className="text-xs text-[#64748B] tabular-nums">
                  Lat: {data.report.latitude.toFixed(5)}, Lng: {data.report.longitude.toFixed(5)}
                </div>

                <div className="pt-4 border-t border-[#F1F5F9] space-y-3 text-xs text-[#475467]">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                      Kategori
                    </span>
                    <strong className="text-sm text-[#0F172A]">
                      {data.report.category?.name || "Lingkungan & Fasilitas"}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                      Instansi Terkait
                    </span>
                    <strong className="text-sm text-[#0F172A]">
                      {data.report.assigned_org
                        ? data.report.assigned_org.name
                        : "Ditangani jalur komunitas / menunggu penerusan"}
                    </strong>
                  </div>
                </div>

                {data.report.status === "resolved" && (
                  <div className="rounded-[10px] bg-[#EDF7F5] border border-[#B7E4DC] p-3 flex items-start gap-2 text-xs text-[#0F6D5C]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Laporan berstatus Selesai pada {formatDateTime(data.report.resolved_at)}.
                    </span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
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
    </WorkspaceOrPublicShell>
  );
}
