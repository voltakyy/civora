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
          className={`relative w-full rounded-2xl overflow-hidden select-none bg-[#FAF8F3] ${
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
            className="absolute top-0 bottom-0 z-10 w-0.5 bg-white shadow-[0_0_8px_rgba(28,43,36,0.45)] pointer-events-none peer-focus-visible:[&>div]:ring-4 peer-focus-visible:[&>div]:ring-[#F28C38]"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1C2B24] text-white border-2 border-[#F28C38] shadow-md flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>

          <span className="absolute bottom-3 left-3 z-10 rounded-full bg-[#1C2B24]/92 text-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider pointer-events-none">
            Sebelum
          </span>
          <span className="absolute bottom-3 right-3 z-10 rounded-full bg-[#1F6F54]/95 text-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider pointer-events-none">
            Sesudah
          </span>
        </div>
        {!compact && (
          <p className="text-xs text-[#55685E] text-center">
            Geser pegangan ke kiri atau kanan (atau gunakan tombol panah keyboard) untuk membandingkan kondisi lapangan.
          </p>
        )}
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#43544B]">
            Sebelum Aksi
          </div>
          <div className={`${compact ? "h-[190px]" : "aspect-[16/10]"} rounded-2xl overflow-hidden bg-[#FAF8F3]`}>
            {impact.before_photo_url ? (
              <img
                src={withBasePath(impact.before_photo_url)}
                alt={`Kondisi sebelum aksi pada ${activity.title}`}
                width={800}
                height={500}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-[#55685E]">
                Tidak ada foto sebelum
              </div>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1F6F54]">
            Sesudah Aksi
          </div>
          <div className={`${compact ? "h-[190px]" : "aspect-[16/10]"} rounded-2xl overflow-hidden bg-[#E9F5EE]`}>
            {impact.after_photo_url ? (
              <img
                src={withBasePath(impact.after_photo_url)}
                alt={`Kondisi sesudah aksi pada ${activity.title}`}
                width={800}
                height={500}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-[#55685E]">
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
              <span className="text-xs font-bold text-[#1F6F54]">
                {activity.organization?.name || "Komunitas Mitra"}
              </span>
              <SimulationBadge isSimulated={activity.is_simulated} />
            </div>
            <h4 className="text-base sm:text-lg font-extrabold text-[#1C2B24] leading-snug">
              {activity.title}
            </h4>
            <p className="text-xs text-[#43544B] leading-relaxed line-clamp-3">
              {impact.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1C2B24] tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F3] px-2.5 py-1">
              <Users className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
              {impact.attended_count} Relawan
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F3] px-2.5 py-1">
              <Clock className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
              {impact.total_volunteer_hours}j
            </span>
            {hasBoth && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === "slider" ? "split" : "slider")}
                className="inline-flex items-center gap-1 rounded-full border border-[#DCE4DB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C2B24] hover:border-[#1F6F54]"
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
              className="civic-studio-link gap-1.5 min-h-9 text-xs font-bold text-[#1C2B24] hover:text-[#1F6F54]"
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
    <article className="civic-cushion p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#1F6F54]">
              {activity.organization?.name || "Komunitas Mitra"}
            </span>
            <SimulationBadge isSimulated={activity.is_simulated} />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#1C2B24] leading-snug">
            {activity.title}
          </h3>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {hasBoth && (
            <button
              type="button"
              onClick={() => setViewMode(viewMode === "slider" ? "split" : "slider")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4DB] bg-[#FAF8F3] px-3.5 min-h-10 text-xs font-semibold text-[#1C2B24] hover:border-[#1F6F54] transition-colors"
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
          <span className="text-xs text-[#55685E] tabular-nums">
            {formatDate(impact.published_at)}
          </span>
        </div>
      </div>

      {mediaBox}

      <p className="text-sm text-[#43544B] leading-relaxed">{impact.summary}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DCE4DB]/75">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#1C2B24] tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F3] px-3 py-1.5">
            <Users className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
            {impact.attended_count} Relawan Hadir
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F3] px-3 py-1.5">
            <Clock className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
            {impact.total_volunteer_hours} Jam Kontribusi
          </span>
        </div>

        {linkedReport && (
          <Link
            href={`/issues/${linkedReport.id}`}
            className="civic-studio-link gap-1.5 min-h-10 text-xs font-bold text-[#1C2B24] hover:text-[#1F6F54]"
          >
            Audit Laporan {linkedReport.tracking_code}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
