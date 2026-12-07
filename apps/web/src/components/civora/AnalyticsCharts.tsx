"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnalyticsOverview } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/format";

const GOTONG_ROYONG_COLORS = ["#1F6F54", "#F28C38", "#1C2B24", "#2D8A6B", "#9A4F0C", "#6D8276"];

export function AnalyticsCharts({ data }: { data: AnalyticsOverview }) {
  const statusData = (data.by_status || []).map((s) => ({
    name: STATUS_LABELS[s.name as keyof typeof STATUS_LABELS] || s.name,
    count: s.count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="civic-cushion p-6 sm:p-7">
        <div className="mb-5">
          <h3 className="text-base font-bold text-[#1C2B24]">Distribusi Laporan per Kategori</h3>
          <p className="text-xs text-[#55685E]">
            Konsentrasi kebutuhan wilayah berdasarkan laporan yang tervalidasi.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.by_category || []}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE4DB" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#55685E" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: "#1C2B24" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#DCE4DB",
                  borderRadius: "16px",
                  fontSize: "12px",
                  color: "#1C2B24",
                }}
              />
              <Bar dataKey="count" name="Jumlah Laporan" radius={[0, 8, 8, 0]} isAnimationActive={false}>
                {(data.by_category || []).map((_, index) => (
                  <Cell key={index} fill={GOTONG_ROYONG_COLORS[index % GOTONG_ROYONG_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="civic-cushion p-6 sm:p-7">
        <div className="mb-5">
          <h3 className="text-base font-bold text-[#1C2B24]">Tren Laporan &amp; Penyelesaian</h3>
          <p className="text-xs text-[#55685E]">
            Perbandingan laporan masuk dan penyelesaian kolaboratif per bulan.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.monthly_trend || []}
              margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE4DB" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#55685E" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#55685E" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#DCE4DB",
                  borderRadius: "16px",
                  fontSize: "12px",
                  color: "#1C2B24",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#43544B" }} />
              <Bar dataKey="submitted" name="Laporan Masuk" fill="#1C2B24" radius={[8, 8, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="resolved" name="Selesai" fill="#1F6F54" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="lg:col-span-2 pt-4 border-t border-[#DCE4DB]">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#1C2B24]">Spektrum Status Penanganan</h3>
            <p className="text-xs text-[#55685E]">
              Distribusi terbuka laporan di jalur verifikasi, aksi komunitas, dan penyelesaian akhir.
            </p>
          </div>
          <span className="text-xs font-bold text-[#1F6F54] tabular-nums">
            Total {statusData.reduce((acc, i) => acc + i.count, 0)} laporan tercatat
          </span>
        </div>

        {/* Continuous multi-segment proportional bar instead of 7 boxes */}
        <div className="h-4 w-full rounded-full bg-[#ECE8DE] overflow-hidden flex gap-0.5 p-0.5 mb-5">
          {statusData.map((item, idx) => {
            const total = Math.max(1, statusData.reduce((acc, s) => acc + s.count, 0));
            const pct = Math.max(4, (item.count / total) * 100);
            return (
              <div
                key={item.name}
                style={{
                  width: `${pct}%`,
                  backgroundColor: GOTONG_ROYONG_COLORS[idx % GOTONG_ROYONG_COLORS.length],
                }}
                title={`${item.name}: ${item.count}`}
                className="h-full rounded-full transition-all duration-700"
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-y-4 gap-x-6 pt-2">
          {statusData.map((item, idx) => (
            <div key={item.name} className="space-y-1">
              <div className="inline-flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: GOTONG_ROYONG_COLORS[idx % GOTONG_ROYONG_COLORS.length] }}
                />
                <span className="text-2xl font-extrabold text-[#1C2B24] tabular-nums">{item.count}</span>
              </div>
              <div className="text-xs text-[#55685E] leading-snug">{item.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
