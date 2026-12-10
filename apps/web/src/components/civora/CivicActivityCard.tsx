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
    <article className="shape-card bg-white border border-[#E2E8F0] overflow-hidden flex items-stretch shadow-xs hover:border-[#CBD5E1] transition-colors">
      {/* Left Rail: Calendar Date & Time Block */}
      <div className="w-[74px] sm:w-[82px] shrink-0 border-r border-[#E2E8F0] bg-[#EEF3FA] text-[#163A70] flex flex-col items-center justify-center p-2.5 text-center">
        <span className="text-[10px] font-bold uppercase tracking-wider">{cal.month}</span>
        <span className="text-xl font-extrabold leading-none tabular-nums my-1 text-[#0F2442]">
          {cal.day}
        </span>
        <span className="text-[11px] font-semibold tabular-nums">{cal.time}</span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#163A70]">{activity.organization?.name}</span>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full border text-xs font-semibold",
                  isCompleted
                    ? "bg-[#EDF7F5] border-[#B7E4DC] text-[#0F6D5C]"
                    : "bg-[#EEF3FA] border-[#BFDBFE] text-[#163A70]"
                )}
              >
                {isCompleted ? "Selesai" : "Kuota Tersedia"}
              </span>
              <SimulationBadge isSimulated={activity.is_simulated} />
            </div>
            <span className="text-xs font-bold text-[#0F172A] tabular-nums">
              {activity.registered_count} / {activity.volunteer_quota} relawan
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
            {activity.title}
          </h3>
          <p className="text-xs text-[#475467] line-clamp-2">{activity.description}</p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#667085]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#163A70] shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[230px]">{activity.location_name}</span>
            </span>
            {activity.linked_report && (
              <Link
                href={`/issues/${activity.linked_report.id}`}
                className="inline-flex items-center gap-1 font-semibold text-[#163A70] hover:underline tabular-nums"
              >
                {activity.linked_report.tracking_code}
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            )}
          </div>

          {/* Volunteer Capacity Bar */}
          <div className="w-full h-1.5 rounded-full bg-[#EEF3FA] overflow-hidden">
            <div
              className="h-full bg-[#163A70] rounded-full transition-all"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#667085] tabular-nums">
            Terisi {ratio}% kapasitas
          </span>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {extraActions}
            {!extraActions && onJoinToggle && canJoin && !isCompleted && (
              <button
                type="button"
                onClick={() => onJoinToggle(activity.id, isReg)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors",
                  isReg
                    ? "bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#163A70]"
                    : "bg-[#0F2442] text-white hover:bg-[#163A70]"
                )}
              >
                {isReg ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6D5C]" aria-hidden="true" />
                    <span>Terdaftar (Batalkan)</span>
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
              <span className="px-3 py-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#667085]">
                Pemantauan Kuota{roleLabel ? ` · ${roleLabel}` : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
