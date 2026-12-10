"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Construction,
  Droplets,
  Leaf,
  Lightbulb,
  MapPin,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";
import { ActionabilityBadge, StatusBadge, UrgencyBadge, cn } from "@/components/ui/primitives";
import { withBasePath } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Report, ReportStatus } from "@/lib/types";

interface CategoryVisual {
  shortTitle: string;
  shortSub: string;
  boxCls: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

function getCategoryVisual(report: Report): CategoryVisual {
  const slug = report.category?.slug || "";
  const titleLower = report.title.toLowerCase();
  if (slug === "drainase" || titleLower.includes("saluran") || titleLower.includes("drainase")) {
    return {
      shortTitle: "Drainase",
      shortSub: "Saluran Air",
      boxCls: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
      Icon: Droplets,
    };
  }
  if (titleLower.includes("lampu") || titleLower.includes("pju")) {
    return {
      shortTitle: "PJU",
      shortSub: "Penerangan",
      boxCls: "bg-[#FEF7EC] text-[#B45309] border-[#FDE68A]",
      Icon: Lightbulb,
    };
  }
  if (slug === "infrastruktur") {
    return {
      shortTitle: "Jalan",
      shortSub: "Fasilitas",
      boxCls: "bg-[#EEF3FA] text-[#163A70] border-[#BFDBFE]",
      Icon: Construction,
    };
  }
  if (slug === "lingkungan") {
    return {
      shortTitle: "Lingkungan",
      shortSub: "Taman & Sampah",
      boxCls: "bg-[#EDF7F5] text-[#0F6D5C] border-[#B7E4DC]",
      Icon: Leaf,
    };
  }
  return {
    shortTitle: "Wilayah",
    shortSub: "Laporan Kota",
    boxCls: "bg-[#EEF3FA] text-[#163A70] border-[#BFDBFE]",
    Icon: ShieldCheck,
  };
}

function getProgressConfig(status: ReportStatus): { activeCount: number; barCls: string } {
  switch (status) {
    case "submitted":
      return { activeCount: 1, barCls: "bg-[#64748B]" };
    case "under_review":
    case "verified":
      return { activeCount: 2, barCls: "bg-[#2563EB]" };
    case "forwarded_to_authority":
    case "in_progress":
      return { activeCount: 3, barCls: "bg-[#D97706]" };
    case "resolved":
      return { activeCount: 4, barCls: "bg-[#0F6D5C]" };
    case "rejected":
      return { activeCount: 4, barCls: "bg-[#B42318]" };
    default:
      return { activeCount: 1, barCls: "bg-[#64748B]" };
  }
}

const STAGE_LABELS = ["Lapor", "Verifikasi", "Penanganan", "Tuntas"];

export function CivicReportCard({
  report,
  onToggleSupport,
  canSupport = true,
  onHover,
  highlighted = false,
  ctaHref,
  ctaLabel = "Detail",
  extraActions,
  showThumbnail = true,
}: {
  report: Report;
  onToggleSupport?: (reportId: string) => void;
  canSupport?: boolean;
  onHover?: (report: Report | null) => void;
  highlighted?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
  extraActions?: React.ReactNode;
  showThumbnail?: boolean;
}) {
  const cat = getCategoryVisual(report);
  const CatIcon = cat.Icon;
  const isDone = report.status === "resolved" || report.status === "rejected";
  const prog = getProgressConfig(report.status);
  const coverMedia = showThumbnail
    ? report.media?.[report.media.length - 1] || report.media?.[0]
    : undefined;
  const targetHref = ctaHref || `/issues/${report.id}`;

  return (
    <article
      onMouseEnter={() => onHover?.(report)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "shape-card bg-white border overflow-hidden transition-all flex flex-col justify-between",
        highlighted
          ? "border-[#163A70] shadow-md"
          : "border-[#E2E8F0] shadow-xs hover:border-[#CBD5E1]"
      )}
    >
      {/* 1. Top Header Strip: Tracking Code + Status Pill | Priority Signal Meter */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            title={
              report.is_simulated
                ? "Data Simulasi Pilot Kota Semarang (Techcomfest 2027)"
                : undefined
            }
            className="px-2 py-0.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[#0F172A] text-xs font-bold tabular-nums shrink-0"
          >
            {report.tracking_code}
          </span>
          <StatusBadge status={report.status} />
        </div>
        <UrgencyBadge urgency={report.urgency} resolved={isDone} />
      </div>

      {/* 2. Body: Explicit Category Rail + Main Structured Content */}
      <div className="flex items-stretch flex-1">
        <div className="w-[78px] sm:w-[86px] shrink-0 border-r border-[#E2E8F0] bg-[#F8FAFC] flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 text-center">
          <div className={cn("w-10 h-10 rounded-[12px] border grid place-items-center", cat.boxCls)}>
            <CatIcon className="w-5 h-5" aria-hidden={true} />
          </div>
          <span className="text-[11px] font-bold text-[#0F172A] leading-tight">{cat.shortTitle}</span>
          <span className="text-[10px] text-[#667085] leading-tight">{cat.shortSub}</span>
        </div>

        <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              <Link href={targetHref} className="block group">
                <h3 className="text-sm sm:text-[15px] font-bold text-[#0F172A] group-hover:text-[#163A70] transition-colors leading-snug line-clamp-2">
                  {report.title}
                </h3>
              </Link>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#163A70] shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[220px]">{report.address_text}</span>
                </span>
                <span className="tabular-nums">&middot; {formatDate(report.created_at)}</span>
              </div>
            </div>
            {coverMedia && (
              <Link
                href={targetHref}
                className="w-20 h-16 rounded-[10px] overflow-hidden border border-[#E2E8F0] shrink-0 bg-[#F8FAFC] hidden sm:block"
              >
                <img
                  src={withBasePath(coverMedia.file_url)}
                  alt={coverMedia.caption || report.title}
                  className="w-full h-full object-cover"
                />
              </Link>
            )}
          </div>

          {/* 4-Stage Progress Bar with Unified Stage Tone */}
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {STAGE_LABELS.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    idx + 1 <= prog.activeCount ? prog.barCls : "bg-[#E2E8F0]"
                  )}
                />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-[10.5px]">
              {STAGE_LABELS.map((lbl, idx) => {
                const isCurrent = idx + 1 === prog.activeCount;
                return (
                  <span
                    key={lbl}
                    className={cn(
                      idx === 1 || idx === 2 ? "text-center" : idx === 3 ? "text-right" : "",
                      isCurrent ? "font-bold text-[#0F172A]" : "text-[#667085]"
                    )}
                  >
                    {lbl}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Footer: Support Count + Explicit Owner Pill on Left | Solid CTA on Right */}
          <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {onToggleSupport && canSupport ? (
                <button
                  type="button"
                  onClick={() => onToggleSupport(report.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-semibold tabular-nums px-2.5 py-1 rounded-full border transition-colors",
                    report.user_supported
                      ? "bg-[#EEF3FA] border-[#BFDBFE] text-[#163A70]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475467] hover:text-[#0F172A] hover:border-[#CBD5E1]"
                  )}
                >
                  <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{report.support_count}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-[#475467] tabular-nums">
                  <ThumbsUp className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
                  <span>{report.support_count}</span>
                </span>
              )}
              <ActionabilityBadge actionability={report.actionability} />
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {extraActions}
              <Link
                href={targetHref}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F2442] text-white text-xs font-semibold hover:bg-[#163A70] transition-colors shrink-0"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
