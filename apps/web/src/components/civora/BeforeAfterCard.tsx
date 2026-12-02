"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Columns2, SlidersHorizontal, Users } from "lucide-react";
import { Activity, ActivityImpactReport, Report } from "@/lib/types";
import { SimulationBadge } from "@/components/ui/primitives";
import { formatDate } from "@/lib/format";

export function BeforeAfterCard({
  impact,
  activity,
  linkedReport,
}: {
  impact: ActivityImpactReport;
  activity: Activity;
  linkedReport?: Report | null;
}) {
  const hasBoth = Boolean(impact.before_photo_url && impact.after_photo_url);
  const [viewMode, setViewMode] = useState<"slider" | "split">("slider");
  const [sliderPos, setSliderPos] = useState(52);

  return (
    <div className="civic-shell-outer">
      <div className="civic-shell-inner p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#167D83]">
                {activity.organization?.name || "Komunitas Mitra"}
              </span>
              <SimulationBadge isSimulated={activity.is_simulated} />
            </div>
            <h3 className="text-base font-bold text-[#172D38]">{activity.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            {hasBoth && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === "slider" ? "split" : "slider")}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E9E6] bg-[#F9FAF8] px-2.5 py-1 text-[11px] font-semibold text-[#153B50] hover:border-[#167D83] cursor-pointer"
              >
                {viewMode === "slider" ? (
                  <>
                    <Columns2 className="w-3 h-3" />
                    Berdampingan
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="w-3 h-3" />
                    Mode Geser
                  </>
                )}
              </button>
            )}
            <span className="text-xs text-[#7B8B92] tabular-nums">
              {formatDate(impact.published_at)}
            </span>
          </div>
        </div>

        {(impact.before_photo_url || impact.after_photo_url) &&
          (hasBoth && viewMode === "slider" ? (
            <div className="space-y-2">
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#E2E9E6] select-none bg-[#F4F6F2]">
                {/* After (base layer) */}
                <img
                  src={impact.after_photo_url}
                  alt="Kondisi sesudah aksi"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Before (clipped overlay) */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={impact.before_photo_url}
                    alt="Kondisi sebelum aksi"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Vertical Divider Handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(21,59,80,0.45)] pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#153B50] text-white border-2 border-white shadow-md flex items-center justify-center">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </div>
                </div>

                <span className="absolute top-2.5 left-2.5 rounded-full bg-[#172D38]/80 text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider pointer-events-none">
                  Sebelum
                </span>
                <span className="absolute top-2.5 right-2.5 rounded-full bg-[#27845B]/90 text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider pointer-events-none">
                  Sesudah
                </span>

                <input
                  type="range"
                  min={5}
                  max={95}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Geser perbandingan sebelum dan sesudah aksi"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
              </div>
              <p className="text-[11px] text-[#7B8B92] text-center">
                Geser pegangan ke kiri/kanan untuk membandingkan kondisi sebelum dan sesudah aksi
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#586970]">
                  Sebelum Aksi
                </div>
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E2E9E6] bg-[#F4F6F2]">
                  {impact.before_photo_url ? (
                    <img
                      src={impact.before_photo_url}
                      alt="Kondisi sebelum aksi"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#7B8B92]">
                      Tidak ada foto sebelum
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#27845B]">
                  Sesudah Aksi
                </div>
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#27845B]/35 bg-[#EAF6F0]">
                  {impact.after_photo_url ? (
                    <img
                      src={impact.after_photo_url}
                      alt="Kondisi sesudah aksi"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#7B8B92]">
                      Tidak ada foto sesudah
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

        <p className="text-sm text-[#586970] leading-relaxed">{impact.summary}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E9E6]">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#172D38] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#167D83]" />
              {impact.attended_count} Relawan Hadir
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#167D83]" />
              {impact.total_volunteer_hours} Jam Kontribusi
            </span>
          </div>

          {linkedReport && (
            <Link
              href={`/issues/${linkedReport.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#153B50] hover:text-[#167D83]"
            >
              Audit Laporan {linkedReport.tracking_code}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
