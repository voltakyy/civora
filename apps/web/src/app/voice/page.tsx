"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Info, MapPin, Megaphone, MessageSquare, PlusCircle, Search, Send, ShieldCheck, ThumbsUp } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { Button, EmptyState, SimulationBadge } from "@/components/ui/primitives";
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
              Module 2 · CIVORA Voice
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
              Aspirasi &amp; Usulan Pembangunan Partisipatif
            </h1>
            <p className="text-sm text-[#586970] max-w-2xl">
              Warga mengusulkan solusi pembangunan wilayah, memberi dukungan, dan berdiskusi secara
              konstruktif bersama komunitas serta instansi mitra.
            </p>
          </div>
          <Link href="/dashboard/voice">
            <Button variant="primary">
              <PlusCircle className="w-4 h-4" />
              Ajukan Usulan
            </Button>
          </Link>
        </div>

        <div className="rounded-xl border border-[#247BA0]/30 bg-[#EBF4F8] px-4 py-3 text-xs sm:text-sm text-[#172D38] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#247BA0] shrink-0 mt-0.5" />
          <p>
            <strong>Catatan Tata Kelola:</strong> Dukungan warga di CIVORA Voice berfungsi sebagai
            masukan partisipatif untuk peninjauan program/mitra, bukan keputusan otomatis mengenai
            alokasi anggaran pemerintah.
          </p>
        </div>

        <div className="civic-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#7B8B92] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari usulan warga..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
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
            icon={<Megaphone className="w-5 h-5" />}
            title="Belum ada usulan yang cocok"
            description="Jadilah warga pertama yang menyampaikan usulan perbaikan lingkungan Anda."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {proposals.map((p) => (
              <article key={p.id} className="civic-card civic-card-hover p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#E8F4F1] text-[#153B50] px-2.5 py-0.5 text-xs font-semibold">
                        {p.category?.name}
                      </span>
                      <SimulationBadge isSimulated={p.is_simulated} />
                    </div>
                    <span className="rounded-full border border-[#E2E9E6] bg-[#F9FAF8] px-2.5 py-0.5 text-xs font-medium text-[#586970]">
                      {PROPOSAL_STATUS_LABELS[p.status] || p.status}
                    </span>
                  </div>

                  <button
                    onClick={() => openDetail(p.id)}
                    className="text-left block w-full cursor-pointer"
                  >
                    <h2 className="text-lg font-bold text-[#172D38] hover:text-[#167D83] transition-colors">
                      {p.title}
                    </h2>
                  </button>

                  <p className="text-sm text-[#586970] line-clamp-2">{p.proposed_solution}</p>

                  <div className="text-xs text-[#586970] flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#167D83]" />
                      {p.address_text || p.region?.name}
                    </span>
                    <span>Oleh {p.author?.full_name || "Warga"}</span>
                    <span className="tabular-nums">{formatDate(p.created_at)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E9E6] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={p.user_voted ? "secondary" : "outline"}
                      onClick={() => handleVote(p.id)}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{p.support_count}</span> Dukungan
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openDetail(p.id)}>
                      <MessageSquare className="w-3.5 h-3.5" />
                      Diskusi ({p.comment_count ?? 0})
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.proposal.title || ""}
        subtitle={`${selected?.proposal.region?.name || ""} · Status: ${
          PROPOSAL_STATUS_LABELS[selected?.proposal.status || ""] || ""
        }`}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="space-y-3 text-sm text-[#172D38]">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#586970]">
                  Latar Belakang Masalah
                </div>
                <p className="mt-1 text-[#586970]">{selected.proposal.problem_context}</p>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
                  Solusi yang Diusulkan
                </div>
                <p className="mt-1">{selected.proposal.proposed_solution}</p>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#27845B]">
                  Dampak yang Diharapkan
                </div>
                <p className="mt-1 text-[#586970]">{selected.proposal.expected_impact}</p>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-y border-[#E2E9E6]">
              <Button
                size="sm"
                variant={selected.user_voted ? "secondary" : "primary"}
                onClick={() => handleVote(selected.proposal.id)}
              >
                <ThumbsUp className="w-4 h-4" />
                {selected.user_voted ? "Anda Mendukung" : "Dukung Usulan"} (
                {selected.proposal.support_count})
              </Button>
              <span className="text-xs text-[#7B8B92]">
                Diusulkan oleh {selected.proposal.author?.full_name}
              </span>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[#172D38]">
                Diskusi &amp; Tanggapan ({selected.comments.length})
              </h4>
              {selected.comments.map((cm) => (
                <div
                  key={cm.id}
                  className={`rounded-xl border p-3.5 text-sm space-y-1 ${
                    cm.is_official_response
                      ? "bg-[#E8F4F1] border-[#167D83]/45"
                      : "bg-[#F9FAF8] border-[#E2E9E6]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#172D38] inline-flex items-center gap-1.5">
                      {cm.user?.full_name}
                      {cm.is_official_response && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#153B50] text-white px-2 py-0.5 text-[10px]">
                          <ShieldCheck className="w-3 h-3 text-[#70B7A5]" />
                          Tanggapan Mitra
                        </span>
                      )}
                    </span>
                    <span className="text-[#7B8B92] tabular-nums">
                      {formatDateTime(cm.created_at)}
                    </span>
                  </div>
                  <p className="text-[#172D38]">{cm.body}</p>
                </div>
              ))}

              {user ? (
                <form onSubmit={handleComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Tulis masukan atau pertanyaan..."
                    className="flex-1 h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
                  />
                  <Button type="submit" size="md" disabled={!commentBody.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              ) : (
                <p className="text-xs text-[#586970]">
                  <Link href="/login" className="text-[#167D83] font-semibold underline">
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
