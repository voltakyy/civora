import React from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/primitives";

export function Footer() {
  return (
    <footer className="mt-auto bg-[#0F2442] text-[#CBD5E1] py-7 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
        <span>CIVORA &middot; Portal Layanan Publik &amp; Partisipasi Warga Pemerintah Kota Semarang (Pilot)</span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/login"
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "min-h-8 text-xs px-3.5 bg-white/10 text-white border-white/25 hover:bg-white hover:text-[#0F2442]",
            })}
          >
            Masuk
          </Link>
          <Link
            href="/transparency"
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "min-h-8 text-xs px-3.5 bg-white/10 text-white border-white/25 hover:bg-white hover:text-[#0F2442]",
            })}
          >
            Transparansi
          </Link>
        </div>
      </div>
    </footer>
  );
}
