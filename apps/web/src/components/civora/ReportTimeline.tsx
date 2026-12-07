import React from "react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { formatDateTime } from "@/lib/format";
import { ReportStatusLog } from "@/lib/types";

export function ReportTimeline({ logs }: { logs: ReportStatusLog[] }) {
  if (!logs || logs.length === 0) {
    return <p className="text-sm text-[#55685E]">Belum ada riwayat perubahan status.</p>;
  }

  return (
    <ol className="relative border-l-2 border-[#DCE4DB] ml-3 space-y-5">
      {logs.map((log, idx) => {
        const isLast = idx === logs.length - 1;
        return (
          <li key={log.id} className="ml-6">
            <span
              className={`absolute -left-[11px] flex items-center justify-center w-5 h-5 rounded-full ring-4 ring-[#FAF8F3] ${
                log.to_status === "resolved"
                  ? "bg-[#1F6F54] text-white"
                  : isLast
                  ? "bg-[#F28C38] text-[#1C2B24]"
                  : "bg-[#CDE7D8] text-[#1C2B24]"
              }`}
            >
              {log.to_status === "resolved" ? (
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Clock className="w-3 h-3" aria-hidden="true" />
              )}
            </span>
            <div className="civic-cushion p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={log.to_status} />
                <span className="text-xs text-[#55685E] tabular-nums">
                  {formatDateTime(log.created_at)}
                </span>
              </div>
              <p className="text-sm text-[#1C2B24] leading-relaxed">{log.note}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#55685E]">
                <span>Oleh: {log.actor_user?.full_name || "Sistem"}</span>
                {log.actor_org && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F5EE] text-[#1C2B24] px-2.5 py-0.5 font-semibold">
                    <ShieldCheck className="w-3 h-3 text-[#1F6F54]" aria-hidden="true" />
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
                    className="w-full max-w-sm h-36 object-cover rounded-xl border border-[#DCE4DB]"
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
