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
  SimulationBadge,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/primitives";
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
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/issues"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#586970] hover:text-[#153B50]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Peta &amp; Daftar Laporan
        </Link>

        {loading ? (
          <div className="civic-card p-10 text-center text-sm text-[#586970]">
            Memuat detail akuntabilitas laporan...
          </div>
        ) : !data ? (
          <div className="civic-card p-10 text-center text-sm text-[#586970]">
            Laporan tidak ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Content */}
            <div className="lg:col-span-8 space-y-6">
              <div className="civic-card p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#153B50] text-white px-2.5 py-1 text-xs font-bold tabular-nums">
                      {data.report.tracking_code}
                    </span>
                    <StatusBadge status={data.report.status} />
                    <ActionabilityBadge actionability={data.report.actionability} />
                    <SimulationBadge isSimulated={data.report.is_simulated} />
                  </div>
                  <UrgencyBadge urgency={data.report.urgency} />
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50] leading-snug">
                  {data.report.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#586970]">
                  <span className="inline-flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-[#167D83]" />
                    Pelapor: <strong className="text-[#172D38]">{data.reporter_name}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#167D83]" />
                    {data.report.address_text} ({data.report.region?.name})
                  </span>
                  <span className="tabular-nums">{formatDateTime(data.report.created_at)}</span>
                </div>

                <p className="text-sm sm:text-base text-[#172D38] leading-relaxed whitespace-pre-line">
                  {data.report.description}
                </p>

                {data.media && data.media.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {data.media.map((m) => (
                      <figure
                        key={m.id}
                        className="rounded-xl overflow-hidden border border-[#E2E9E6] bg-[#F9FAF8]"
                      >
                        <img
                          src={m.file_url}
                          alt={m.caption || "Dokumentasi laporan"}
                          className="w-full h-48 object-cover"
                        />
                        <figcaption className="px-3 py-2 text-xs text-[#586970] flex items-center justify-between">
                          <span>{m.caption || "Foto dokumentasi"}</span>
                          <span className="uppercase font-semibold text-[10px] text-[#167D83]">
                            {m.stage}
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-[#E2E9E6] flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant={data.user_supported ? "secondary" : "outline"}
                    onClick={handleSupport}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {data.user_supported ? "Didukung" : "Konfirmasi & Dukung"} (
                    <span className="tabular-nums">{data.report.support_count}</span>)
                  </Button>

                  {(data.report.actionability === "community_solvable" ||
                    data.report.actionability === "hybrid") &&
                    data.report.status !== "resolved" && (
                      <Link
                        href={
                          hasVerifiedCommunity
                            ? `/dashboard/action-network?report_id=${data.report.id}`
                            : "/community"
                        }
                      >
                        <Button variant="primary">
                          <HandHeart className="w-4 h-4" />
                          {hasVerifiedCommunity
                            ? "Inisiasi Aksi Komunitas"
                            : "Lihat Peluang Action Network"}
                        </Button>
                      </Link>
                    )}
                </div>
              </div>

              {/* Linked Community Activities & Impact */}
              {data.linked_activities && data.linked_activities.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-lg font-bold text-[#153B50]">
                    Aksi Kolaboratif Terkait (CIVORA Action Network)
                  </h2>
                  {data.linked_activities.map((act) =>
                    act.impact_report ? (
                      <BeforeAfterCard
                        key={act.id}
                        impact={act.impact_report}
                        activity={act}
                      />
                    ) : (
                      <div key={act.id} className="civic-card p-5 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#167D83]">
                            {act.organization?.name}
                          </div>
                          <h3 className="text-base font-bold text-[#172D38]">{act.title}</h3>
                          <p className="text-xs text-[#586970]">
                            {act.registered_count}/{act.volunteer_quota} relawan terdaftar ·{" "}
                            {act.location_name}
                          </p>
                        </div>
                        <Link href="/community">
                          <Button variant="primary" size="sm">
                            Daftar Relawan
                          </Button>
                        </Link>
                      </div>
                    )
                  )}
                </section>
              )}

              {/* Immutable Audit Timeline */}
              <section className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-[#153B50]">
                    Riwayat Status &amp; Audit Trail Transparansi
                  </h2>
                  <p className="text-xs text-[#586970]">
                    Setiap perubahan status mencatat waktu, pihak pelaksana, dan keterangan tindak lanjut.
                  </p>
                </div>
                <ReportTimeline logs={data.status_logs} />
              </section>

              {/* Discussion & Additional Information */}
              <section className="civic-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#167D83]" />
                  <h2 className="text-base font-bold text-[#172D38]">
                    Informasi Tambahan &amp; Diskusi ({data.comments.length})
                  </h2>
                </div>

                <div className="space-y-3">
                  {data.comments.length === 0 ? (
                    <p className="text-sm text-[#586970]">
                      Belum ada informasi tambahan dari warga maupun mitra.
                    </p>
                  ) : (
                    data.comments.map((cm) => (
                      <div
                        key={cm.id}
                        className={`rounded-xl border p-4 space-y-1.5 ${
                          cm.is_official
                            ? "border-[#167D83]/45 bg-[#E8F4F1]/60"
                            : "border-[#E2E9E6] bg-[#F9FAF8]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#172D38]">
                            <span>{cm.user?.full_name || "Warga"}</span>
                            {cm.is_official && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#153B50] text-white px-2 py-0.5 text-[10px]">
                                <ShieldCheck className="w-3 h-3 text-[#70B7A5]" />
                                {cm.organization?.name || "Resmi"}
                              </span>
                            )}
                          </div>
                          <span className="text-[#7B8B92] tabular-nums">
                            {formatDateTime(cm.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[#172D38] leading-relaxed">{cm.body}</p>
                      </div>
                    ))
                  )}
                </div>

                {user ? (
                  <form onSubmit={handleAddComment} className="space-y-3 pt-2">
                    <textarea
                      rows={3}
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder="Tambahkan informasi kondisi lapangan atau tanggapan..."
                      className="w-full rounded-xl border border-[#E2E9E6] bg-white p-3 text-sm text-[#172D38] focus:outline-2 focus:outline-[#167D83]"
                    />
                    <Button type="submit" disabled={submitting || !commentBody.trim()}>
                      <Send className="w-4 h-4" />
                      {submitting ? "Mengirim..." : "Kirim Komentar"}
                    </Button>
                  </form>
                ) : (
                  <div className="rounded-xl bg-[#F4F6F2] p-3 text-xs text-[#586970] flex items-center justify-between">
                    <span>Masuk untuk menambahkan informasi atau komentar lapangan.</span>
                    <Link href="/login" className="font-semibold text-[#167D83] hover:underline">
                      Masuk
                    </Link>
                  </div>
                )}
              </section>
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
              <div className="civic-card p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#172D38]">Titik Koordinat Laporan</h3>
                <CivicMap
                  center={[data.report.latitude, data.report.longitude]}
                  zoom={15}
                  heightClass="h-[240px]"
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
                <div className="text-xs text-[#586970] tabular-nums">
                  Lat: {data.report.latitude.toFixed(5)}, Lng: {data.report.longitude.toFixed(5)}
                </div>
              </div>

              <div className="civic-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#172D38]">Penanggung Jawab &amp; Jalur</h3>
                <div className="space-y-2 text-xs text-[#586970]">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider">Kategori</span>
                    <strong className="text-sm text-[#172D38]">{data.report.category?.name}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider">
                      Instansi Terkait
                    </span>
                    <strong className="text-sm text-[#172D38]">
                      {data.report.assigned_org
                        ? data.report.assigned_org.name
                        : "Belum diteruskan ke instansi mitra"}
                    </strong>
                  </div>
                </div>
                {data.report.status === "resolved" && (
                  <div className="rounded-xl bg-[#EAF6F0] border border-[#27845B]/35 p-3 flex items-start gap-2 text-xs text-[#27845B]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Laporan telah berstatus Selesai pada {formatDateTime(data.report.resolved_at)}.
                    </span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
