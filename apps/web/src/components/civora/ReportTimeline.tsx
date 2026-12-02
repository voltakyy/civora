import React from "react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/format";
import { ReportStatusLog } from "@/lib/types";

export function ReportTimeline({ logs }: { logs: ReportStatusLog[] }) {
  if (!logs || logs.length === 0) {
    return <p className="text-sm text-[#586970]">Belum ada riwayat perubahan status.</p>;
  }

  return (
    <ol className="relative border-l-2 border-[#E2E9E6] ml-3 space-y-6">
      {logs.map((log, idx) => {
        const isLast = idx === logs.length - 1;
        return (
          <li key={log.id} className="ml-6">
            <span
              className={`absolute -left-[11px] flex items-center justify-center w-5 h-5 rounded-full ring-4 ring-white ${
                log.to_status === "resolved"
                  ? "bg-[#27845B] text-white"
                  : isLast
                  ? "bg-[#167D83] text-white"
                  : "bg-[#E2E9E6] text-[#153B50]"
              }`}
            >
              {log.to_status === "resolved" ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <Clock className="w-3 h-3" />
              )}
            </span>
            <div className="civic-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={log.to_status} />
                <span className="text-xs text-[#7B8B92] tabular-nums">
                  {formatDateTime(log.created_at)}
                </span>
              </div>
              <p className="text-sm text-[#172D38] leading-relaxed">{log.note}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#586970]">
                <span>Oleh: {log.actor_user?.full_name || "Sistem"}</span>
                {log.actor_org && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4F1] text-[#153B50] px-2 py-0.5 font-medium">
                    <ShieldCheck className="w-3 h-3 text-[#167D83]" />
                    {log.actor_org.name}
                  </span>
                )}
              </div>
              {log.evidence_url && (
                <div className="pt-2">
                  <img
                    src={log.evidence_url}
                    alt="Bukti penyelesaian"
                    className="w-full max-w-sm h-36 object-cover rounded-lg border border-[#E2E9E6]"
                  />
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
