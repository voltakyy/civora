import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Flame,
  GitMerge,
  Info,
  MinusCircle,
  Send,
  ShieldAlert,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { ACTIONABILITY_LABELS, STATUS_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, ReportStatus } from "@/lib/types";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(" ");
}

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  const base =
    "btn-editorial inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163A70] disabled:opacity-55 disabled:pointer-events-none transition-colors";
  const variants: Record<ButtonVariant, string> = {
    primary: "bg-[#163A70] text-white hover:bg-[#0F2B54] rounded-full shadow-xs",
    secondary: "bg-[#0F2442] text-white hover:bg-[#163A70] rounded-[10px] shadow-xs",
    accent: "bg-[#163A70] text-white hover:bg-[#0F2B54] rounded-full shadow-xs font-semibold",
    outline:
      "bg-white text-[#0F172A] border border-[#CBD5E1] rounded-[10px] hover:border-[#163A70] hover:text-[#163A70] hover:bg-[#EEF3FA]",
    ghost: "bg-transparent text-[#475467] rounded-[10px] hover:text-[#0F172A] hover:bg-[#EEF3FA]",
    danger: "bg-[#B42318] text-white rounded-full hover:bg-[#912018]",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-10 px-3.5 text-xs",
    md: "min-h-11 px-4 text-sm",
    lg: "min-h-12 px-6 text-sm",
  };
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}

export function KineticLink({
  href,
  label,
  tone = "primary",
  size = "md",
  className,
}: {
  href: string;
  label: string;
  tone?: "primary" | "dark" | "accent" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  const tones = {
    primary: "bg-[#163A70] border-[#163A70] text-white hover:bg-[#0F2B54] rounded-full",
    dark: "bg-[#0F2442] border-[#0F2442] text-white hover:bg-[#163A70] rounded-full",
    accent: "bg-[#163A70] border-[#163A70] text-white hover:bg-[#0F2B54] rounded-full font-semibold",
    light: "bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#163A70] hover:bg-[#EEF3FA] rounded-[10px]",
  };
  const pad = size === "lg" ? "px-6 py-2.5 min-h-11 text-sm" : "px-4 py-2 min-h-9 text-xs sm:text-sm";

  return (
    <Link
      href={href}
      className={cn(
        "btn-editorial inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap border shadow-xs transition-colors",
        tones[tone],
        pad,
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

export function KineticButton({
  label,
  onClick,
  type = "button",
  disabled,
  tone = "primary",
  size = "md",
  className,
}: {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: "primary" | "dark" | "accent" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  const tones = {
    primary: "bg-[#163A70] border-[#163A70] text-white hover:bg-[#0F2B54] rounded-full",
    dark: "bg-[#0F2442] border-[#0F2442] text-white hover:bg-[#163A70] rounded-full",
    accent: "bg-[#163A70] border-[#163A70] text-white hover:bg-[#0F2B54] rounded-full font-semibold",
    light: "bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#163A70] hover:bg-[#EEF3FA] rounded-[10px]",
  };
  const pad = size === "lg" ? "px-6 py-2.5 min-h-11 text-sm" : "px-4 py-2 min-h-9 text-xs sm:text-sm";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "btn-editorial inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap border shadow-xs transition-colors disabled:opacity-55 disabled:pointer-events-none",
        tones[tone],
        pad,
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </button>
  );
}

export function StudioSectionHead({
  label,
  meta,
  dark = false,
}: {
  index?: string;
  label: string;
  meta: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 pb-3 border-b text-xs sm:text-sm font-medium",
        dark ? "border-white/15 text-[#D8E6DD]" : "border-[#DCE4DB] text-[#55685E]"
      )}
    >
      <div className={cn("font-semibold", dark ? "text-white" : "text-[#1C2B24]")}>
        {label}
      </div>
      <div className="tabular-nums">{meta}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    submitted: {
      bg: "bg-[#F8FAFC] border-[#CBD5E1]",
      text: "text-[#475467]",
      icon: <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    under_review: {
      bg: "bg-[#FFF7ED] border-[#FED7AA]",
      text: "text-[#C2410C]",
      icon: <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    verified: {
      bg: "bg-[#EEF3FA] border-[#BFDBFE]",
      text: "text-[#163A70]",
      icon: <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    forwarded_to_authority: {
      bg: "bg-[#EFF6FF] border-[#93C5FD]",
      text: "text-[#1D4ED8]",
      icon: <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    in_progress: {
      bg: "bg-[#FEF7EC] border-[#FDE68A]",
      text: "text-[#9A5B13]",
      icon: <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    resolved: {
      bg: "bg-[#EDF7F5] border-[#B7E4DC]",
      text: "text-[#0F6D5C]",
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    rejected: {
      bg: "bg-[#FEF2F2] border-[#FECACA]",
      text: "text-[#B42318]",
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };
  const cfg = styles[status] || styles.submitted;
  return (
    <span
      className={cn(
        "rounded-full inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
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
  const map: Record<
    Exclude<Actionability, "unclassified">,
    { cls: string; icon: React.ReactNode }
  > = {
    community_solvable: {
      cls: "bg-[#EDF7F5] text-[#0F6D5C] border-[#B7E4DC]",
      icon: <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    hybrid: {
      cls: "bg-[#EEF3FA] text-[#163A70] border-[#BFDBFE]",
      icon: <GitMerge className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    authority_only: {
      cls: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
      icon: <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };
  const cfg = map[actionability];
  return (
    <span
      className={cn(
        "rounded-full inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        cfg.cls
      )}
    >
      {cfg.icon}
      {ACTIONABILITY_LABELS[actionability]}
    </span>
  );
}

export function UrgencyBadge({ urgency, resolved = false }: { urgency: string; resolved?: boolean }) {
  if (resolved) {
    return (
      <span
        title="Laporan sudah selesai ditangani"
        className="rounded-full inline-flex items-center gap-1 border bg-[#F8FAFC] text-[#667085] border-[#E2E8F0] px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6D5C] shrink-0" aria-hidden="true" />
        Arsip Tuntas
      </span>
    );
  }
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    low: {
      cls: "bg-[#F8FAFC] text-[#475467] border-[#E2E8F0]",
      icon: <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    medium: {
      cls: "bg-[#EEF3FA] text-[#163A70] border-[#BFDBFE]",
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    high: {
      cls: "bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA] font-semibold",
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    critical: {
      cls: "bg-[#FEF2F2] text-[#B42318] border-[#FECACA] font-bold",
      icon: <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  };
  const cfg = map[urgency] || map.medium;
  return (
    <span
      title={`Tingkat urgensi: ${URGENCY_LABELS[urgency] || urgency}`}
      className={cn(
        "rounded-full inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        cfg.cls
      )}
    >
      {cfg.icon}
      {URGENCY_LABELS[urgency] || urgency}
    </span>
  );
}

export function SimulationBadge({ isSimulated }: { isSimulated?: boolean }) {
  if (!isSimulated) return null;
  return (
    <span
      title="Data percontohan untuk demonstrasi ekosistem CIVORA (bukan integrasi live instansi pemerintah)"
      className="rounded-full inline-flex items-center gap-1 bg-[#EEF3FA] border border-[#BFDBFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#163A70] whitespace-nowrap"
    >
      Simulasi Pilot
    </span>
  );
}

export function SimulationBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-[12px] border border-[#BFDBFE] bg-[#EEF3FA] text-[#0F172A] flex items-center gap-2.5",
        compact ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-xs sm:text-sm"
      )}
    >
      <Info className="w-3.5 h-3.5 text-[#1F6F54] shrink-0" aria-hidden="true" />
      <p className="leading-snug">
        <strong className="font-semibold text-[#1C2B24]">Transparansi Data Pilot:</strong>{" "}
        {compact
          ? "Skenario Kota Semarang (Techcomfest 2027), bukan API resmi instansi."
          : "Entitas Simulasi Pilot memakai skenario Kota Semarang (Techcomfest 2027), bukan integrasi API instansi aktif."}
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
    <div className="civic-cushion p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#FAF8F3] border border-[#DCE4DB] flex items-center justify-center text-[#1F6F54]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-bold text-[#1C2B24]">{title}</h3>
      <p className="text-sm text-[#43544B] max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
