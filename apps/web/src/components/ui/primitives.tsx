import React from "react";
import { AlertTriangle, CheckCircle2, Clock, FileCheck2, Info, Send, ShieldAlert } from "lucide-react";
import { ACTIONABILITY_LABELS, STATUS_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, ReportStatus } from "@/lib/types";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(" ");
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const base =
    "btn-editorial inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167D83] disabled:opacity-55 disabled:pointer-events-none cursor-pointer";
  const variants = {
    primary: "bg-[#167D83] text-white hover:bg-[#12666B] shadow-sm",
    secondary: "bg-[#153B50] text-white hover:bg-[#102E3F] shadow-sm",
    outline:
      "bg-white text-[#172D38] border border-[#E2E9E6] hover:border-[#167D83] hover:bg-[#F4F6F2]",
    ghost: "bg-transparent text-[#586970] hover:text-[#153B50] hover:bg-[#E2E9E6]/50",
    danger: "bg-[#D85C5C] text-white hover:bg-[#c04c4c]",
  };
  const sizes = {
    sm: "h-9 px-3.5 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-sm",
  };
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    submitted: {
      bg: "bg-[#F4F6F2] border-[#E2E9E6]",
      text: "text-[#586970]",
      icon: <Send className="w-3 h-3" />,
    },
    under_review: {
      bg: "bg-[#FDF5E7] border-[#E8A23A]/40",
      text: "text-[#9A6212]",
      icon: <Clock className="w-3 h-3" />,
    },
    verified: {
      bg: "bg-[#E8F4F1] border-[#70B7A5]/60",
      text: "text-[#153B50]",
      icon: <FileCheck2 className="w-3 h-3" />,
    },
    forwarded_to_authority: {
      bg: "bg-[#EBF4F8] border-[#247BA0]/40",
      text: "text-[#1E6482]",
      icon: <Info className="w-3 h-3" />,
    },
    in_progress: {
      bg: "bg-[#EBF4F8] border-[#167D83]/45",
      text: "text-[#167D83]",
      icon: <Clock className="w-3 h-3" />,
    },
    resolved: {
      bg: "bg-[#EAF6F0] border-[#27845B]/45",
      text: "text-[#27845B]",
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
    rejected: {
      bg: "bg-[#FBECEC] border-[#D85C5C]/45",
      text: "text-[#B53D3D]",
      icon: <ShieldAlert className="w-3 h-3" />,
    },
  };
  const cfg = styles[status] || styles.submitted;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        cfg.bg,
        cfg.text
      )}
    >
      {cfg.icon}
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function ActionabilityBadge({ actionability }: { actionability: Actionability }) {
  if (actionability === "unclassified") return null;
  const map: Record<Exclude<Actionability, "unclassified">, string> = {
    community_solvable: "bg-[#70B7A5]/25 text-[#172D38] border-[#70B7A5]/50",
    hybrid: "bg-[#153B50]/10 text-[#153B50] border-[#153B50]/25",
    authority_only: "bg-[#EBF4F8] text-[#247BA0] border-[#247BA0]/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        map[actionability]
      )}
    >
      {ACTIONABILITY_LABELS[actionability]}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const map: Record<string, string> = {
    low: "bg-[#F4F6F2] text-[#586970] border-[#E2E9E6]",
    medium: "bg-[#EBF4F8] text-[#247BA0] border-[#247BA0]/25",
    high: "bg-[#FDF5E7] text-[#9A6212] border-[#E8A23A]/40",
    critical: "bg-[#FBECEC] text-[#B53D3D] border-[#D85C5C]/40",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        map[urgency] || map.medium
      )}
    >
      {urgency === "critical" && <AlertTriangle className="w-3 h-3" />}
      Urgensi: {URGENCY_LABELS[urgency] || urgency}
    </span>
  );
}

export function SimulationBadge({ isSimulated }: { isSimulated?: boolean }) {
  if (!isSimulated) return null;
  return (
    <span
      title="Data percontohan untuk demonstrasi ekosistem CIVORA (bukan integrasi live instansi pemerintah)"
      className="inline-flex items-center gap-1 rounded-full bg-[#70B7A5]/25 border border-[#70B7A5]/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#172D38] whitespace-nowrap"
    >
      Simulasi Pilot
    </span>
  );
}

export function SimulationBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#70B7A5]/50 bg-[#E8F4F1]/80 text-[#172D38] flex items-start gap-2.5",
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3 text-xs sm:text-sm"
      )}
    >
      <Info className="w-4 h-4 text-[#167D83] shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-[#153B50]">Transparansi Data Pilot:</strong>{" "}
        Entitas bertanda <em>Simulasi Pilot</em> menggunakan data skenario Kota Semarang untuk demonstrasi Techcomfest 2027. CIVORA tidak mengklaim integrasi API resmi pemerintah tanpa kemitraan terverifikasi.
      </p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="civic-card p-10 text-center flex flex-col items-center justify-center gap-3">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F4F6F2] border border-[#E2E9E6] flex items-center justify-center text-[#167D83]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-[#172D38]">{title}</h3>
      <p className="text-sm text-[#586970] max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
