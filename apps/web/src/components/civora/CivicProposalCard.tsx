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
    <article className="rounded-[12px] bg-white border border-[#E8EDF3] hover:border-[#CBD5E1] transition-colors flex items-stretch overflow-hidden">
      {/* Subtle Feather-Bordered Quorum Column */}
      <div className="w-[68px] sm:w-[74px] shrink-0 border-r border-[#F1F5F9] flex flex-col items-center justify-center p-2.5 text-center gap-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0F6D5C]">Kuorum</span>
        <span className="text-base font-bold text-[#0F172A] tabular-nums leading-tight">
          {ratio}%
        </span>
        <span className="text-[11px] text-[#64748B] tabular-nums">
          {proposal.support_count}/{quorumTarget}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#0F6D5C]">
                {proposal.category?.name || "Usulan Warga"}
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">&middot;</span>
              <span className="text-[#475467]">
                {PROPOSAL_STATUS_LABELS[proposal.status] || proposal.status}
              </span>
              <SimulationBadge isSimulated={proposal.is_simulated} />
            </div>
            <span className="text-[#64748B] inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">{proposal.comment_count ?? 0}</span>
            </span>
          </div>

          <h3 className="text-[15px] sm:text-base font-semibold text-[#0F172A] leading-snug">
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

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[240px]">
                {proposal.address_text || proposal.region?.name}
              </span>
            </span>
            <span aria-hidden="true">&middot;</span>
            <span>{proposal.author?.full_name || "Warga"}</span>
            <span className="tabular-nums">&middot; {formatDate(proposal.created_at)}</span>
          </div>

          <div className="w-full h-1 rounded-full bg-[#EFF3F8] overflow-hidden">
            <div
              className="h-full bg-[#0F6D5C] rounded-full transition-all"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>

        {/* Clean Feather Footer */}
        <div className="pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onVote && canVote ? (
              <button
                type="button"
                onClick={() => onVote(proposal.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-colors",
                  proposal.user_voted
                    ? "bg-[#EDF7F5] border-[#0F6D5C]/40 text-[#0F6D5C]"
                    : "bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#163A70]"
                )}
              >
                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {proposal.user_voted ? "Didukung" : "Dukung"} ({proposal.support_count})
                </span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] tabular-nums">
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
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2442] hover:text-[#163A70] transition-colors px-2 py-1 rounded-[6px] hover:bg-[#EEF3FA] ml-auto"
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
