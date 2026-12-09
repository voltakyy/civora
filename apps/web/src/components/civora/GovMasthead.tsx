import React from "react";
import { ShieldCheck } from "lucide-react";

export function GovMasthead({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <div
      className="bg-[#0F2442] text-[#E6EDF7] border-b border-[#0A1930] px-4 sm:px-6 py-1.5 text-[11.5px] font-medium"
      role="region"
      aria-label="Identitas Portal Resmi"
    >
      <div
        className={
          fullWidth
            ? "w-full flex flex-wrap items-center justify-between gap-2"
            : "max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2"
        }
      >
        <span className="inline-flex items-center gap-1.5 text-[#F8FAFC]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
          <span>Portal Layanan Publik &amp; Partisipasi Warga &middot; Pilot Pemerintah Kota Semarang</span>
        </span>
        <span className="text-[11px] text-[#B6C8E4]">Sistem Terpadu &middot; Terverifikasi</span>
      </div>
    </div>
  );
}
