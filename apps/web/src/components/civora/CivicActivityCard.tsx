"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Users } from "lucide-react";
import { SimulationBadge, cn } from "@/components/ui/primitives";
import { Activity } from "@/lib/types";

function parseCalendarRail(isoDate: string) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) {
    return { month: "DES", day: "--", time: "08.00" };
  }
  const months = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
  const month = months[d.getMonth()] || "DES";
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return { month, day, time: `${hh}.${mm}` };
}

export function CivicActivityCard({
  activity,
  canJoin = true,
  onJoinToggle,
  roleLabel,
  extraActions,
}: {
  activity: Activity;
  canJoin?: boolean;
  onJoinToggle?: (id: string, isRegistered: boolean) => void;
  roleLabel?: string;
  extraActions?: React.ReactNode;
}) {
  const cal = parseCalendarRail(activity.start_at);
  const ratio = Math.min(
    100,
    Math.round((activity.registered_count / Math.max(1, activity.volunteer_quota)) * 100)
  );
  const isReg = Boolean(activity.my_registration_status);
  const isCompleted = activity.status === "completed";

  return (
    <article className="rounded-[12px] bg-white border border-[#E8EDF3] hover:border-[#CBD5E1] transition-colors flex items-stretch overflow-hidden">
      {/* Subtle Calendar Date Column */}
      <div className="w-[68px] sm:w-[74px] shrink-0 border-r border-[#F1F5F9] flex flex-col items-center justify-center p-2.5 text-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#163A70]">{cal.month}</span>
        <span className="text-xl font-bold leading-none tabular-nums my-1 text-[#0F2442]">
          {cal.day}
        </span>
        <span className="text-[11px] font-medium text-[#64748B] tabular-nums">{cal.time}</span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#163A70]">{activity.organization?.name}</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">&middot;</span>
              <span className={cn("font-medium", isCompleted ? "text-[#0F6D5C]" : "text-[#475467]")}>
                {isCompleted ? "Selesai" : "Kuota Tersedia"}
              </span>
              <SimulationBadge isSimulated={activity.is_simulated} />
            </div>
            <span className="font-semibold text-[#0F172A] tabular-nums">
              {activity.registered_count}/{activity.volunteer_quota}
            </span>
          </div>

          <h3 className="text-[15px] sm:text-base font-semibold text-[#0F172A] leading-snug">
            {activity.title}
          </h3>
          <p className="text-xs text-[#475467] line-clamp-2">{activity.description}</p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[230px]">{activity.location_name}</span>
            </span>
            {activity.linked_report && (
              <Link
                href={`/issues/${activity.linked_report.id}`}
                className="font-medium text-[#163A70] hover:underline tabular-nums"
              >
                &middot; {activity.linked_report.tracking_code}
              </Link>
            )}
          </div>

          <div className="w-full h-1 rounded-full bg-[#EFF3F8] overflow-hidden pt-0">
            <div
              className="h-full bg-[#163A70] rounded-full transition-all"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>

        {/* Feather Footer */}
        <div className="pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#64748B] tabular-nums">
            Terisi {ratio}% kapasitas
          </span>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {extraActions}
            {!extraActions && onJoinToggle && canJoin && !isCompleted && (
              <button
                type="button"
                onClick={() => onJoinToggle(activity.id, isReg)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors",
                  isReg
                    ? "bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#163A70]"
                    : "bg-[#0F2442] text-white hover:bg-[#163A70]"
                )}
              >
                {isReg ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6D5C]" aria-hidden="true" />
                    <span>Terdaftar</span>
                  </>
                ) : (
                  <>
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ikut Relawan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            )}
            {!extraActions && !canJoin && (
              <span className="text-xs font-medium text-[#64748B]">
                Pemantauan Kuota{roleLabel ? ` · ${roleLabel}` : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
