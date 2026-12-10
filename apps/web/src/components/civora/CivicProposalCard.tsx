"use client";

import React from "react";
import { ArrowRight, MapPin, MessageSquare, ThumbsUp } from "lucide-react";
import { SimulationBadge, cn } from "@/components/ui/primitives";
import { PROPOSAL_STATUS_LABELS, formatDate } from "@/lib/format";
import { Proposal } from "@/lib/types";

export function CivicProposalCard({
  proposal,
  quorumTarget = 40,
  canVote = true,
  onVote,
  onOpenDetail,
  extraControls,
}: {
  proposal: Proposal;
  quorumTarget?: number;
  canVote?: boolean;
  onVote?: (id: string) => void;
  onOpenDetail?: (id: string) => void;
  extraControls?: React.ReactNode;
}) {
  const ratio = Math.min(100, Math.round((proposal.support_count / Math.max(1, quorumTarget)) * 100));

  return (
    <article className="shape-card bg-white border border-[#E2E8F0] overflow-hidden flex items-stretch shadow-xs hover:border-[#CBD5E1] transition-colors">
      {/* Left Rail: Read-only Quorum Meter (Unambiguous) */}
      <div className="w-[74px] sm:w-[82px] shrink-0 border-r border-[#E2E8F0] bg-[#F8FAFC] flex flex-col items-center justify-center p-2.5 text-center gap-0.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F6D5C]">Kuorum</span>
        <span className="text-base font-extrabold text-[#0F172A] tabular-nums leading-tight">
          {ratio}%
        </span>
        <span className="text-[11px] text-[#667085] tabular-nums">
          {proposal.support_count}/{quorumTarget}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#EDF7F5] text-[#0F6D5C] border border-[#B7E4DC] text-xs font-semibold">
                {proposal.category?.name || "Usulan Warga"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#163A70] border border-[#BFDBFE] text-xs font-semibold">
                {PROPOSAL_STATUS_LABELS[proposal.status] || proposal.status}
              </span>
              <SimulationBadge isSimulated={proposal.is_simulated} />
            </div>
            <span className="text-xs text-[#667085] inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">{proposal.comment_count ?? 0} komentar</span>
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
            {onOpenDetail ? (
              <button
                type="button"
                onClick={() => onOpenDetail(proposal.id)}
                className="text-left hover:text-[#163A70] transition-colors"
              >
                {proposal.title}
              </button>
            ) : (
              proposal.title
            )}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#667085]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#163A70] shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[240px]">
                {proposal.address_text || proposal.region?.name}
              </span>
            </span>
            <span>{proposal.author?.full_name || "Warga"}</span>
            <span className="tabular-nums">&middot; {formatDate(proposal.created_at)}</span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#EEF3FA] overflow-hidden">
            <div
              className="h-full bg-[#0F6D5C] rounded-full transition-all"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>

        {/* Footer: Explicit ThumbsUp Dukung Button + Diskusi CTA */}
        <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onVote && canVote ? (
              <button
                type="button"
                onClick={() => onVote(proposal.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors",
                  proposal.user_voted
                    ? "bg-[#EDF7F5] border-[#0F6D5C] text-[#0F6D5C]"
                    : "bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] hover:border-[#163A70]"
                )}
              >
                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {proposal.user_voted ? "Didukung" : "Dukung"} ({proposal.support_count})
                </span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#475467] tabular-nums">
                <ThumbsUp className="w-3.5 h-3.5 text-[#0F6D5C]" aria-hidden="true" />
                <span>{proposal.support_count} dukungan</span>
              </span>
            )}
            {extraControls}
          </div>

          {onOpenDetail && (
            <button
              type="button"
              onClick={() => onOpenDetail(proposal.id)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F2442] text-white text-xs font-semibold hover:bg-[#163A70] transition-colors ml-auto"
            >
              <span>Diskusi</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
