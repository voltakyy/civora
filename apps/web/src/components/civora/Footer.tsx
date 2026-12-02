import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E9E6] bg-[#153B50] text-[#F4F6F2] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#70B7A5]" />
              </div>
              <div>
                <div className="font-bold text-lg text-white">CIVORA</div>
                <div className="text-xs text-[#70B7A5]">Connected Civic Ecosystem</div>
              </div>
            </div>
            <p className="text-sm text-white/80 leading-relaxed max-w-md">
              Connecting People, Government, and Communities to Build Better Cities. Dari
              identifikasi masalah warga hingga aksi kolaboratif yang terdokumentasi dan
              terukur dampaknya.
            </p>
            <p className="text-xs text-white/60">
              Techcomfest 2027 · Tema: Smart Governance &amp; Public Service
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#70B7A5]">
              Ekosistem Modul
            </div>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link href="/issues" className="hover:text-white">CIVORA Report (Isu Publik)</Link></li>
              <li><Link href="/community" className="hover:text-white">CIVORA Action Network</Link></li>
              <li><Link href="/voice" className="hover:text-white">CIVORA Voice (Aspirasi)</Link></li>
              <li><Link href="/services" className="hover:text-white">CIVORA Service (Direktori)</Link></li>
              <li><Link href="/transparency" className="hover:text-white">Transparansi &amp; Insight</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#70B7A5]">
              Prinsip Tata Kelola
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              CIVORA menghormati kewenangan instansi pemerintah. Platform tidak mengklaim
              kewenangan eksekutif tanpa kerja sama resmi. Data wilayah pilot Kota Semarang
              ditandai jelas sebagai simulasi demonstrasi.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              <Link href="/about" className="text-[#70B7A5] hover:underline">
                Tentang &amp; Roadmap
              </Link>
              <Link href="/login" className="text-[#70B7A5] hover:underline">
                Portal Akun &amp; Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
