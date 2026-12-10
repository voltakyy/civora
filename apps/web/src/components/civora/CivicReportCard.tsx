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
  boxCls: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

function getCategoryVisual(report: Report): CategoryVisual {
  const slug = report.category?.slug || "";
  const titleLower = report.title.toLowerCase();
  if (slug === "drainase" || titleLower.includes("saluran") || titleLower.includes("drainase")) {
    return {
      shortTitle: "Drainase",
      boxCls: "bg-[#EFF6FF] text-[#1D4ED8]",
      Icon: Droplets,
    };
  }
  if (titleLower.includes("lampu") || titleLower.includes("pju")) {
    return {
      shortTitle: "PJU",
      boxCls: "bg-[#FEF7EC] text-[#B45309]",
      Icon: Lightbulb,
    };
  }
  if (slug === "infrastruktur") {
    return {
      shortTitle: "Infrastruktur",
      boxCls: "bg-[#EEF3FA] text-[#163A70]",
      Icon: Construction,
    };
  }
  if (slug === "lingkungan") {
    return {
      shortTitle: "Lingkungan",
      boxCls: "bg-[#EDF7F5] text-[#0F6D5C]",
      Icon: Leaf,
    };
  }
  return {
    shortTitle: "Wilayah",
    boxCls: "bg-[#EEF3FA] text-[#163A70]",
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
  const targetHref = ctaHref || `/issues/${report.id}`;

  return (
    <article
      onMouseEnter={() => onHover?.(report)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "rounded-[12px] bg-white border p-4 sm:p-5 transition-colors flex flex-col justify-between gap-3.5",
        highlighted
          ? "border-[#163A70] shadow-sm"
          : "border-[#E8EDF3] hover:border-[#CBD5E1]"
      )}
    >
      {/* Top Meta Line: Plain inline tracking code + category (NO boxy code pill) | Status + Signal Bars */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] min-w-0">
          <span
            title={report.is_simulated ? "Data percontohan Semarang" : undefined}
            className="font-medium text-[#64748B] tabular-nums"
          >
            {report.tracking_code}
          </span>
          <span aria-hidden="true">&middot;</span>
          <StatusBadge status={report.status} />
        </div>
        <UrgencyBadge urgency={report.urgency} resolved={isDone} />
      </div>

      {/* Main Row: Quiet Icon Tile + Readable Title & Location */}
      <div className="flex items-start gap-3.5">
        <div
          className={cn("w-9 h-9 rounded-[8px] grid place-items-center shrink-0 mt-0.5", cat.boxCls)}
          title={cat.shortTitle}
        >
          <CatIcon className="w-4 h-4" aria-hidden={true} />
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <Link href={targetHref} className="block group">
            <h3 className="text-[15px] sm:text-base font-semibold text-[#0F172A] group-hover:text-[#163A70] transition-colors leading-snug line-clamp-2">
              {report.title}
            </h3>
          </Link>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[260px]">{report.address_text}</span>
            </span>
            <span aria-hidden="true">&middot;</span>
            <span className="tabular-nums">{formatDate(report.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Ultra-slim 4px Stage Line */}
      <div className="space-y-1">
        <div className="grid grid-cols-4 gap-1.5">
          {STAGE_LABELS.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "h-1 rounded-full transition-colors",
                idx + 1 <= prog.activeCount ? prog.barCls : "bg-[#EFF3F8]"
              )}
            />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-[11px]">
          {STAGE_LABELS.map((lbl, idx) => {
            const isCurrent = idx + 1 === prog.activeCount;
            return (
              <span
                key={lbl}
                className={cn(
                  idx === 1 || idx === 2 ? "text-center" : idx === 3 ? "text-right" : "",
                  isCurrent ? "font-semibold text-[#0F172A]" : "text-[#94A3B8]"
                )}
              >
                {lbl}
              </span>
            );
          })}
        </div>
      </div>

      {/* Feather-light Footer */}
      <div className="pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {onToggleSupport && canSupport ? (
            <button
              type="button"
              onClick={() => onToggleSupport(report.id)}
              className={cn(
                "inline-flex items-center gap-1.5 font-medium tabular-nums transition-colors",
                report.user_supported
                  ? "text-[#163A70] font-semibold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              )}
            >
              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{report.support_count} dukungan</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#64748B] tabular-nums">
              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{report.support_count}</span>
            </span>
          )}
          <ActionabilityBadge actionability={report.actionability} />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {extraActions}
          <Link
            href={targetHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2442] hover:text-[#163A70] transition-colors px-2 py-1 rounded-[6px] hover:bg-[#EEF3FA]"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
