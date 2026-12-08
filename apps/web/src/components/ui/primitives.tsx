import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Info,
  Send,
  ShieldAlert,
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
    "btn-editorial inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shape-stepped-tab border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6F54] disabled:opacity-55 disabled:pointer-events-none";
  const variants: Record<ButtonVariant, string> = {
    primary: "bg-[#1F6F54] text-white hover:bg-[#175540] shadow-xs",
    secondary: "bg-[#1C2B24] text-white hover:bg-[#2C4137] shadow-xs",
    accent: "bg-[#F28C38] text-[#1C2B24] hover:bg-[#E07B28] shadow-xs font-bold",
    outline:
      "bg-white text-[#1C2B24] border border-[#6D8276]/55 hover:border-[#1F6F54] hover:bg-[#FAF8F3]",
    ghost: "bg-transparent text-[#43544B] hover:text-[#1C2B24] hover:bg-[#CDE7D8]/45",
    danger: "bg-[#A93232] text-white hover:bg-[#8A2626]",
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
    primary: {
      wrap: "bg-[#1F6F54] text-white hover:bg-[#175540]",
      circle: "bg-[#CDE7D8] text-[#1C2B24]",
    },
    dark: {
      wrap: "bg-[#1C2B24] text-white hover:bg-[#2C4137]",
      circle: "bg-[#F28C38] text-[#1C2B24]",
    },
    accent: {
      wrap: "bg-[#F28C38] text-[#1C2B24] hover:bg-[#E07B28]",
      circle: "bg-[#1C2B24] text-[#FAF8F3]",
    },
    light: {
      wrap: "bg-white text-[#1C2B24] border border-[#DCE4DB] hover:border-[#1F6F54]",
      circle: "bg-[#FAF8F3] text-[#1F6F54]",
    },
  };
  const cfg = tones[tone];
  const pad = size === "lg" ? "pl-5 pr-2 py-2 min-h-13 text-sm" : "pl-4 pr-1.5 py-1.5 min-h-11 text-xs sm:text-sm";
  const circleSize = size === "lg" ? "w-9 h-9" : "w-8 h-8";

  return (
    <Link
      href={href}
      className={cn(
        "civic-kinetic inline-flex items-center justify-between gap-3 rounded-full font-semibold shadow-xs transition-colors whitespace-nowrap",
        cfg.wrap,
        pad,
        className
      )}
    >
      <span className="civic-kinetic-label">
        <span className="civic-kinetic-text">{label}</span>
        <span className="civic-kinetic-text-twin" aria-hidden="true">
          {label}
        </span>
      </span>
      <span
        className={cn(
          "civic-kinetic-circle rounded-full inline-flex items-center justify-center shrink-0",
          cfg.circle,
          circleSize
        )}
        aria-hidden="true"
      >
        <ArrowRight className="w-4 h-4" />
      </span>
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
    primary: {
      wrap: "bg-[#1F6F54] text-white hover:bg-[#175540]",
      circle: "bg-[#CDE7D8] text-[#1C2B24]",
    },
    dark: {
      wrap: "bg-[#1C2B24] text-white hover:bg-[#2C4137]",
      circle: "bg-[#F28C38] text-[#1C2B24]",
    },
    accent: {
      wrap: "bg-[#F28C38] text-[#1C2B24] hover:bg-[#E07B28]",
      circle: "bg-[#1C2B24] text-[#FAF8F3]",
    },
    light: {
      wrap: "bg-white text-[#1C2B24] border border-[#DCE4DB] hover:border-[#1F6F54]",
      circle: "bg-[#FAF8F3] text-[#1F6F54]",
    },
  };
  const cfg = tones[tone];
  const pad = size === "lg" ? "pl-5 pr-2 py-2 min-h-13 text-sm" : "pl-4 pr-1.5 py-1.5 min-h-11 text-xs sm:text-sm";
  const circleSize = size === "lg" ? "w-9 h-9" : "w-8 h-8";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "civic-kinetic inline-flex items-center justify-between gap-3 rounded-full font-semibold shadow-xs transition-colors whitespace-nowrap disabled:opacity-55 disabled:pointer-events-none",
        cfg.wrap,
        pad,
        className
      )}
    >
      <span className="civic-kinetic-label">
        <span className="civic-kinetic-text">{label}</span>
        <span className="civic-kinetic-text-twin" aria-hidden="true">
          {label}
        </span>
      </span>
      <span
        className={cn(
          "civic-kinetic-circle rounded-full inline-flex items-center justify-center shrink-0",
          cfg.circle,
          circleSize
        )}
        aria-hidden="true"
      >
        <ArrowRight className="w-4 h-4" />
      </span>
    </button>
  );
}

export function StudioSectionHead({
  index,
  label,
  meta,
  dark = false,
}: {
  index: string;
  label: string;
  meta: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-12 items-center gap-3 pb-4 border-b text-xs sm:text-sm font-medium",
        dark ? "border-white/15 text-[#D8E6DD]" : "border-[#DCE4DB] text-[#55685E]"
      )}
    >
      <div className={cn("col-span-3 sm:col-span-2 tabular-nums font-semibold", dark ? "text-[#F28C38]" : "text-[#1F6F54]")}>
        [ {index} ]
      </div>
      <div className={cn("col-span-6 sm:col-span-7 font-semibold", dark ? "text-white" : "text-[#1C2B24]")}>
        {label}
      </div>
      <div className="col-span-3 text-right tabular-nums truncate">{meta}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    submitted: {
      bg: "bg-[#FAF8F3] border-[#DCE4DB]",
      text: "text-[#43544B]",
      icon: <Send className="w-3 h-3" aria-hidden="true" />,
    },
    under_review: {
      bg: "bg-[#FDF2E6] border-[#9A4F0C]/35",
      text: "text-[#9A4F0C]",
      icon: <Clock className="w-3 h-3" aria-hidden="true" />,
    },
    verified: {
      bg: "bg-[#E9F5EE] border-[#1F6F54]/35",
      text: "text-[#1F6F54]",
      icon: <FileCheck2 className="w-3 h-3" aria-hidden="true" />,
    },
    forwarded_to_authority: {
      bg: "bg-[#EAF3F5] border-[#1D5B6B]/35",
      text: "text-[#1D5B6B]",
      icon: <Info className="w-3 h-3" aria-hidden="true" />,
    },
    in_progress: {
      bg: "bg-[#CDE7D8]/70 border-[#1F6F54]/40",
      text: "text-[#1C2B24]",
      icon: <Clock className="w-3 h-3" aria-hidden="true" />,
    },
    resolved: {
      bg: "bg-[#E9F5EE] border-[#1F6F54]/45",
      text: "text-[#1F6F54]",
      icon: <CheckCircle2 className="w-3 h-3" aria-hidden="true" />,
    },
    rejected: {
      bg: "bg-[#FBECEC] border-[#A93232]/40",
      text: "text-[#A93232]",
      icon: <ShieldAlert className="w-3 h-3" aria-hidden="true" />,
    },
  };
  const cfg = styles[status] || styles.submitted;
  return (
    <span
      className={cn(
        "shape-badge-leaf inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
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
    community_solvable: "bg-[#CDE7D8] text-[#1C2B24] border-[#1F6F54]/30",
    hybrid: "bg-[#FDF2E6] text-[#9A4F0C] border-[#F28C38]/55",
    authority_only: "bg-[#EAF3F5] text-[#1D5B6B] border-[#1D5B6B]/30",
  };
  return (
    <span
      className={cn(
        "shape-badge-leaf inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        map[actionability]
      )}
    >
      {ACTIONABILITY_LABELS[actionability]}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const map: Record<string, string> = {
    low: "bg-[#FAF8F3] text-[#43544B] border-[#DCE4DB]",
    medium: "bg-[#EAF3F5] text-[#1D5B6B] border-[#1D5B6B]/25",
    high: "bg-[#FDF2E6] text-[#9A4F0C] border-[#9A4F0C]/35",
    critical: "bg-[#FBECEC] text-[#A93232] border-[#A93232]/40",
  };
  return (
    <span
      className={cn(
        "shape-badge-leaf inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        map[urgency] || map.medium
      )}
    >
      {urgency === "critical" && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
      Urgensi: {URGENCY_LABELS[urgency] || urgency}
    </span>
  );
}

export function SimulationBadge({ isSimulated }: { isSimulated?: boolean }) {
  if (!isSimulated) return null;
  return (
    <span
      title="Data percontohan untuk demonstrasi ekosistem CIVORA (bukan integrasi live instansi pemerintah)"
      className="shape-badge-leaf inline-flex items-center gap-1 bg-[#CDE7D8] border border-[#1F6F54]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#1C2B24] whitespace-nowrap"
    >
      Simulasi Pilot
    </span>
  );
}

export function SimulationBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "shape-badge-leaf border border-[#1F6F54]/20 bg-[#E9F5EE]/85 text-[#1C2B24] flex items-center gap-2.5",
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
