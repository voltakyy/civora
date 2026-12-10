import React from "react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/format";
import { ReportStatusLog } from "@/lib/types";

export function ReportTimeline({ logs }: { logs: ReportStatusLog[] }) {
  if (!logs || logs.length === 0) {
    return <p className="text-sm text-[#64748B]">Belum ada riwayat perubahan status.</p>;
  }

  return (
    <ol className="relative border-l border-[#CBD5E1] ml-3 space-y-5">
      {logs.map((log, idx) => {
        const isLast = idx === logs.length - 1;
        return (
          <li key={log.id} className="ml-6">
            <span
              className={`absolute -left-[10px] flex items-center justify-center w-5 h-5 rounded-full border border-white ${
                log.to_status === "resolved"
                  ? "bg-[#0F6D5C] text-white"
                  : isLast
                  ? "bg-[#0F2442] text-white"
                  : "bg-[#EEF3FA] text-[#163A70]"
              }`}
            >
              {log.to_status === "resolved" ? (
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Clock className="w-3 h-3" aria-hidden="true" />
              )}
            </span>
            <div className="rounded-[12px] bg-white border border-[#E8EDF3] p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={log.to_status} />
                <span className="text-xs text-[#64748B] tabular-nums">
                  {formatDateTime(log.created_at)}
                </span>
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed">{log.note}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span>Oleh: {log.actor_user?.full_name || "Sistem"}</span>
                {log.actor_org && (
                  <span className="inline-flex items-center gap-1 text-[#163A70] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {log.actor_org.name}
                  </span>
                )}
              </div>
              {log.evidence_url && (
                <div className="pt-1.5">
                  <img
                    src={log.evidence_url}
                    alt="Bukti penyelesaian"
                    width={400}
                    height={144}
                    className="w-full max-w-sm h-36 object-cover rounded-[10px] border border-[#E8EDF3]"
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
