"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Columns2, SlidersHorizontal, Users } from "lucide-react";
import { Activity, ActivityImpactReport, Report } from "@/lib/types";
import { SimulationBadge } from "@/components/ui/primitives";
import { withBasePath } from "@/lib/api";
import { formatDate } from "@/lib/format";

export function BeforeAfterCard({
  impact,
  activity,
  linkedReport,
  compact = false,
}: {
  impact: ActivityImpactReport;
  activity: Activity;
  linkedReport?: Report | null;
  compact?: boolean;
}) {
  const hasBoth = Boolean(impact.before_photo_url && impact.after_photo_url);
  const [viewMode, setViewMode] = useState<"slider" | "split">("slider");
  const [sliderPos, setSliderPos] = useState(52);
  const sliderId = useId();

  const mediaBox =
    (impact.before_photo_url || impact.after_photo_url) &&
    (hasBoth && viewMode === "slider" ? (
      <div className="space-y-2">
        <div
          className={`relative w-full rounded-[12px] overflow-hidden select-none bg-[#F1F5F9] ${
            compact ? "h-[220px] sm:h-[250px]" : "aspect-[16/10]"
          }`}
        >
          <img
            src={withBasePath(impact.after_photo_url)}
            alt={`Kondisi sesudah aksi pada ${activity.title}`}
            width={800}
            height={500}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={withBasePath(impact.before_photo_url)}
              alt={`Kondisi sebelum aksi pada ${activity.title}`}
              width={800}
              height={500}
              className="w-full h-full object-cover"
            />
          </div>

          <label htmlFor={sliderId} className="visually-hidden">
            Geser perbandingan kondisi sebelum dan sesudah aksi
          </label>
          <input
            id={sliderId}
            type="range"
            min={5}
            max={95}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-valuetext={`${sliderPos}% area sebelum aksi, ${100 - sliderPos}% area sesudah aksi`}
            className="civora-compare-range peer absolute inset-0 z-20 w-full h-full opacity-0 cursor-ew-resize"
          />

          <div
            className="absolute top-0 bottom-0 z-10 w-0.5 bg-white shadow pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0F2442] text-white border-2 border-white shadow-md flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>

          <span className="absolute bottom-3 left-3 z-10 rounded-[6px] bg-[#0F2442]/90 text-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider pointer-events-none">
            Sebelum
          </span>
          <span className="absolute bottom-3 right-3 z-10 rounded-[6px] bg-[#0F6D5C]/92 text-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider pointer-events-none">
            Sesudah
          </span>
        </div>
        {!compact && (
          <p className="text-xs text-[#64748B] text-center">
            Geser pegangan ke kiri atau kanan untuk membandingkan kondisi lapangan.
          </p>
        )}
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#475467]">
            Sebelum Aksi
          </div>
          <div className={`${compact ? "h-[190px]" : "aspect-[16/10]"} rounded-[12px] overflow-hidden bg-[#F1F5F9]`}>
            {impact.before_photo_url ? (
              <img
                src={withBasePath(impact.before_photo_url)}
                alt={`Kondisi sebelum aksi pada ${activity.title}`}
                width={800}
                height={500}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                Tidak ada foto sebelum
              </div>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#0F6D5C]">
            Sesudah Aksi
          </div>
          <div className={`${compact ? "h-[190px]" : "aspect-[16/10]"} rounded-[12px] overflow-hidden bg-[#EDF7F5]`}>
            {impact.after_photo_url ? (
              <img
                src={withBasePath(impact.after_photo_url)}
                alt={`Kondisi sesudah aksi pada ${activity.title}`}
                width={800}
                height={500}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                Tidak ada foto sesudah
              </div>
            )}
          </div>
        </div>
      </div>
    ));

  if (compact) {
    return (
      <article className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7">{mediaBox}</div>
        <div className="md:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#163A70]">
                {activity.organization?.name || "Komunitas Mitra"}
              </span>
              <SimulationBadge isSimulated={activity.is_simulated} />
            </div>
            <h4 className="text-base sm:text-lg font-semibold text-[#0F172A] leading-snug">
              {activity.title}
            </h4>
            <p className="text-xs text-[#475467] leading-relaxed line-clamp-3">
              {impact.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#475467] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
              {impact.attended_count} Relawan
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
              {impact.total_volunteer_hours}j
            </span>
            {hasBoth && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === "slider" ? "split" : "slider")}
                className="inline-flex items-center gap-1 rounded-[6px] border border-[#E8EDF3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:border-[#163A70]"
              >
                {viewMode === "slider" ? (
                  <>
                    <Columns2 className="w-3 h-3" aria-hidden="true" />
                    Split
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                    Geser
                  </>
                )}
              </button>
            )}
          </div>

          {linkedReport && (
            <Link
              href={`/issues/${linkedReport.id}`}
              className="inline-flex items-center gap-1.5 min-h-9 text-xs font-semibold text-[#163A70] hover:underline"
            >
              Audit {linkedReport.tracking_code}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#163A70]">
              {activity.organization?.name || "Komunitas Mitra"}
            </span>
            <SimulationBadge isSimulated={activity.is_simulated} />
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] leading-snug">
            {activity.title}
          </h3>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {hasBoth && (
            <button
              type="button"
              onClick={() => setViewMode(viewMode === "slider" ? "split" : "slider")}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E8EDF3] bg-[#F8FAFC] px-3 h-9 text-xs font-semibold text-[#0F172A] hover:border-[#163A70] transition-colors"
            >
              {viewMode === "slider" ? (
                <>
                  <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Berdampingan
                </>
              ) : (
                <>
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  Mode Geser
                </>
              )}
            </button>
          )}
          <span className="text-xs text-[#64748B] tabular-nums">
            {formatDate(impact.published_at)}
          </span>
        </div>
      </div>

      {mediaBox}

      <p className="text-sm text-[#475467] leading-relaxed">{impact.summary}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1F5F9]">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#475467] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
            {impact.attended_count} Relawan Hadir
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
            {impact.total_volunteer_hours} Jam Kontribusi
          </span>
        </div>

        {linkedReport && (
          <Link
            href={`/issues/${linkedReport.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163A70] hover:underline"
          >
            Audit Laporan {linkedReport.tracking_code}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
