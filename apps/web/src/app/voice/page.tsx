"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Info,
  MapPin,
  Megaphone,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import {
  Button,
  EmptyState,
  KineticLink,
  SimulationBadge,
  StudioSectionHead,
} from "@/components/ui/primitives";
import { CountUpValue, MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, PROPOSAL_STATUS_LABELS } from "@/lib/format";
import { Category, Proposal, ProposalComment } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function VoicePage() {
  const { user, memberships } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<{
    proposal: Proposal;
    comments: ProposalComment[];
    user_voted: boolean;
  } | null>(null);
  const [commentBody, setCommentBody] = useState("");

  const loadProposals = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryId) params.set("category_id", categoryId);
    const res = await apiFetch<Proposal[]>(`/api/v1/proposals?${params.toString()}`);
    setProposals(res.data);
  }, [search, categoryId]);

  useEffect(() => {
    apiFetch<Category[]>("/api/v1/categories?scope=proposal")
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProposals().catch(() => {});
  }, [loadProposals]);

  const openDetail = async (id: string) => {
    const res = await apiFetch<{
      proposal: Proposal;
      comments: ProposalComment[];
      user_voted: boolean;
    }>(`/api/v1/proposals/${id}`);
    setSelected(res.data);
  };

  const handleVote = async (proposalId: string) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const res = await apiFetch<{ voted: boolean; support_count: number }>(
      `/api/v1/proposals/${proposalId}/vote`,
      { method: "POST" }
    );
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId
          ? { ...p, user_voted: res.data.voted, support_count: res.data.support_count }
          : p
      )
    );
    if (selected?.proposal.id === proposalId) {
      setSelected({
        ...selected,
        user_voted: res.data.voted,
        proposal: { ...selected.proposal, support_count: res.data.support_count },
      });
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selected || !commentBody.trim()) return;
    const authOrg = memberships.find(
      (m) => m.organization?.type === "authority" && m.organization.verification_status === "verified"
    );
    await apiFetch(`/api/v1/proposals/${selected.proposal.id}/comments`, {
      method: "POST",
      body: JSON.stringify({
        body: commentBody.trim(),
        organization_id: authOrg?.organization_id || null,
      }),
    });
    setCommentBody("");
    await openDetail(selected.proposal.id);
    await loadProposals();
  };

  const sorted = [...proposals].sort((a, b) => b.support_count - a.support_count);
  const featured = sorted[0] || null;
  const rest = sorted.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
      >
        <StudioSectionHead
          index="M2"
          label="CIVORA Voice · Musyawarah Digital"
          meta={`${proposals.length} Usulan Warga`}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <MaskedHeadline
              immediate
              text="Aspirasi & Usulan Pembangunan Warga"
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              Lembar aspirasi terbuka berperingkat: dukung gagasan paling mendesak atau bentangkan
              rincian solusi tanpa hambatan.
            </p>
          </div>
          <KineticLink href="/dashboard/voice" label="Ajukan Usulan Baru" tone="primary" size="lg" />
        </div>

        <div className="shape-leaf-flip border border-[#1D5B6B]/25 bg-[#EAF3F5] px-5 py-3.5 text-xs sm:text-sm text-[#1C2B24] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1D5B6B] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Catatan Tata Kelola:</strong> Dukungan warga di CIVORA Voice berfungsi sebagai
            masukan partisipatif untuk peninjauan program mitra, bukan keputusan otomatis atas
            alokasi anggaran pemerintah.
          </p>
        </div>

        <div className="py-4 border-y border-[#DCE4DB] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari usulan warga"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari gagasan atau usulan warga..."
              className="w-full h-11 pl-10 pr-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
            />
          </div>
          <select
            aria-label="Filter kategori usulan"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 px-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
          >
            <option value="">Semua Kategori Usulan</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {proposals.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-5 h-5" aria-hidden="true" />}
            title="Belum ada usulan yang cocok"
            description="Jadilah warga pertama yang menyampaikan usulan perbaikan lingkungan Anda."
            action={<KineticLink href="/dashboard/voice" label="Tulis Usulan" tone="primary" />}
          />
        ) : (
          <div className="space-y-10">
            {/* #01 Spotlight Proposal inside Soft Sage Arch-Top Showcase */}
            {featured && (
              <RevealStage variant="arch-unfold">
                <article className="shape-arch-soft bg-[#E9F5EE] border border-[#1F6F54]/20 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="shape-diagonal-tab bg-[#F28C38] text-[#1C2B24] px-3 py-0.5 text-xs font-extrabold">
                        Prioritas #01 Dukungan Tertinggi
                      </span>
                      <span className="rounded-full bg-white text-[#1C2B24] px-3 py-0.5 text-xs font-bold">
                        {featured.category?.name || "Usulan Warga"}
                      </span>
                      <SimulationBadge isSimulated={featured.is_simulated} />
                    </div>
                    <button type="button" onClick={() => openDetail(featured.id)} className="text-left group block">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors">
                        {featured.title}
                      </h2>
                    </button>
                    <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                      {featured.proposed_solution}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#55685E]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                        {featured.address_text || featured.region?.name}
                      </span>
                      <span>Oleh {featured.author?.full_name || "Warga"}</span>
                      <span className="tabular-nums">{formatDate(featured.created_at)}</span>
                    </div>
                  </div>

                  <div className="lg:col-span-4 shape-leaf bg-[#1C2B24] text-white p-6 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#CDE7D8]">
                        Suara Warga
                      </span>
                      <span className="text-xs font-semibold text-[#F28C38]">
                        {PROPOSAL_STATUS_LABELS[featured.status] || featured.status}
                      </span>
                    </div>
                    <div className="text-4xl font-extrabold text-white tabular-nums">
                      <CountUpValue value={featured.support_count} />
                      <span className="text-sm font-medium text-[#CDE7D8] ml-2">dukungan</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={featured.user_voted ? "accent" : "primary"}
                        onClick={() => handleVote(featured.id)}
                        className="rounded-full flex-1"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        {featured.user_voted ? "Didukung" : "Beri Dukungan"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDetail(featured.id)}
                        className="rounded-full"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        {featured.comment_count ?? 0}
                      </Button>
                    </div>
                  </div>
                </article>
              </RevealStage>
            )}

            {/* #02+ Unboxed Ranked Broadsheet Strips with Smooth Inline Accordion */}
            {rest.length > 0 && (
              <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
                {rest.map((p, idx) => {
                  const isExpanded = expandedId === p.id;
                  return (
                    <li key={p.id} className="civic-ruled-row py-6 px-3 sm:px-5 transition-all">
                      <RevealStage variant="slide-up" delayMs={idx * 65}>
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                          <div className="lg:col-span-8 space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-lg font-extrabold text-[#1F6F54] tabular-nums">
                                #{String(idx + 2).padStart(2, "0")}
                              </span>
                              <span className="rounded-full bg-[#CDE7D8] text-[#1C2B24] px-3 py-0.5 text-xs font-bold">
                                {p.category?.name || "Usulan Warga"}
                              </span>
                              <span className="rounded-full border border-[#DCE4DB] bg-white px-3 py-0.5 text-xs font-semibold text-[#43544B]">
                                {PROPOSAL_STATUS_LABELS[p.status] || p.status}
                              </span>
                              <SimulationBadge isSimulated={p.is_simulated} />
                            </div>

                            <button
                              type="button"
                              onClick={() => openDetail(p.id)}
                              className="text-left block group"
                            >
                              <h2 className="text-xl font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors leading-snug">
                                {p.title}
                              </h2>
                            </button>

                            <div className="text-xs text-[#55685E] flex flex-wrap items-center gap-4">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                                {p.address_text || p.region?.name}
                              </span>
                              <span>Oleh {p.author?.full_name || "Warga"}</span>
                              <span className="tabular-nums">{formatDate(p.created_at)}</span>
                            </div>

                            <div className="shape-accord-panel" data-open={isExpanded ? "true" : "false"}>
                              <div className="shape-accord-inner pt-3 space-y-2 text-sm text-[#43544B]">
                                <p>
                                  <strong className="text-[#1C2B24]">Solusi:</strong> {p.proposed_solution}
                                </p>
                                <p>
                                  <strong className="text-[#1F6F54]">Dampak:</strong> {p.expected_impact}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-2">
                            <Button
                              size="sm"
                              variant={p.user_voted ? "secondary" : "outline"}
                              onClick={() => handleVote(p.id)}
                              className="rounded-full"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="tabular-nums">{p.support_count}</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setExpandedId(isExpanded ? null : p.id)}
                              className="rounded-full"
                            >
                              <span>{isExpanded ? "Tutup Ringkasan" : "Ringkasan"}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                                aria-hidden="true"
                              />
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => openDetail(p.id)}
                              className="rounded-full"
                            >
                              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                              Diskusi ({p.comment_count ?? 0})
                            </Button>
                          </div>
                        </div>
                      </RevealStage>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.proposal.title || "Detail Usulan"}
        subtitle={`${selected?.proposal.region?.name || ""} · Status: ${
          PROPOSAL_STATUS_LABELS[selected?.proposal.status || ""] || ""
        }`}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="space-y-3.5 text-sm text-[#1C2B24]">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#55685E]">
                  Latar Belakang Masalah
                </div>
                <p className="mt-1 text-[#43544B] leading-relaxed">{selected.proposal.problem_context}</p>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1F6F54]">
                  Solusi yang Diusulkan
                </div>
                <p className="mt-1 leading-relaxed">{selected.proposal.proposed_solution}</p>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#9A4F0C]">
                  Dampak yang Diharapkan
                </div>
                <p className="mt-1 text-[#43544B] leading-relaxed">{selected.proposal.expected_impact}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3.5 border-y border-[#DCE4DB]">
              <Button
                size="sm"
                variant={selected.user_voted ? "secondary" : "primary"}
                onClick={() => handleVote(selected.proposal.id)}
                className="rounded-full"
              >
                <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                {selected.user_voted ? "Anda Mendukung" : "Dukung Usulan"} (
                {selected.proposal.support_count})
              </Button>
              <span className="text-xs text-[#55685E]">
                Diusulkan oleh {selected.proposal.author?.full_name || "Warga"}
              </span>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#1C2B24]">
                Diskusi &amp; Tanggapan ({selected.comments.length})
              </h3>
              {selected.comments.map((cm) => (
                <div
                  key={cm.id}
                  className={`rounded-2xl border p-3.5 text-sm space-y-1 ${
                    cm.is_official_response
                      ? "bg-[#E9F5EE] border-[#1F6F54]/30"
                      : "bg-[#FAF8F3] border-[#DCE4DB]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1C2B24] inline-flex items-center gap-1.5">
                      {cm.user?.full_name || "Warga"}
                      {cm.is_official_response && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1C2B24] text-white px-2.5 py-0.5 text-[10px]">
                          <ShieldCheck className="w-3 h-3 text-[#F28C38]" aria-hidden="true" />
                          Tanggapan Mitra
                        </span>
                      )}
                    </span>
                    <span className="text-[#55685E] tabular-nums">
                      {formatDateTime(cm.created_at)}
                    </span>
                  </div>
                  <p className="text-[#1C2B24]">{cm.body}</p>
                </div>
              ))}

              {user ? (
                <form onSubmit={handleComment} className="flex gap-2 pt-2">
                  <label htmlFor="voice-comment" className="visually-hidden">
                    Tulis masukan atau pertanyaan
                  </label>
                  <input
                    id="voice-comment"
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Tulis masukan atau pertanyaan..."
                    className="flex-1 h-11 px-4 rounded-full border border-[#DCE4DB] bg-[#FAF8F3] text-sm focus:bg-white"
                  />
                  <Button type="submit" size="md" disabled={!commentBody.trim()} className="rounded-full">
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span className="visually-hidden">Kirim masukan</span>
                  </Button>
                </form>
              ) : (
                <p className="text-xs text-[#55685E]">
                  <Link href="/login" className="text-[#1F6F54] font-bold underline">
                    Masuk
                  </Link>{" "}
                  untuk ikut berdiskusi.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
