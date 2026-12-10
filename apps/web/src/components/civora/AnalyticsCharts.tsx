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

const CIVIC_CHART_COLORS = ["#163A70", "#0F6D5C", "#0F2442", "#2563EB", "#D97706", "#64748B"];

export function AnalyticsCharts({ data }: { data: AnalyticsOverview }) {
  const statusData = (data.by_status || []).map((s) => ({
    name: STATUS_LABELS[s.name as keyof typeof STATUS_LABELS] || s.name,
    count: s.count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Distribusi Laporan per Kategori</h3>
          <p className="text-xs text-[#64748B]">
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
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: "#0F172A" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E8EDF3",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#0F172A",
                }}
              />
              <Bar dataKey="count" name="Jumlah Laporan" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                {(data.by_category || []).map((_, index) => (
                  <Cell key={index} fill={CIVIC_CHART_COLORS[index % CIVIC_CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-[#0F172A]">Tren Laporan &amp; Penyelesaian</h3>
          <p className="text-xs text-[#64748B]">
            Perbandingan laporan masuk dan penyelesaian kolaboratif per bulan.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.monthly_trend || []}
              margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E8EDF3",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#0F172A",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#475467" }} />
              <Bar dataKey="submitted" name="Laporan Masuk" fill="#0F2442" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="resolved" name="Selesai" fill="#0F6D5C" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="lg:col-span-2 pt-4 border-t border-[#E8EDF3]">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Spektrum Status Penanganan</h3>
            <p className="text-xs text-[#64748B]">
              Distribusi terbuka laporan di jalur verifikasi, aksi komunitas, dan penyelesaian akhir.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#163A70] tabular-nums">
            Total {statusData.reduce((acc, i) => acc + i.count, 0)} laporan tercatat
          </span>
        </div>

        <div className="h-3 w-full rounded-full bg-[#EFF3F8] overflow-hidden flex gap-0.5 p-0.5 mb-5">
          {statusData.map((item, idx) => {
            const total = Math.max(1, statusData.reduce((acc, s) => acc + s.count, 0));
            const pct = Math.max(4, (item.count / total) * 100);
            return (
              <div
                key={item.name}
                style={{
                  width: `${pct}%`,
                  backgroundColor: CIVIC_CHART_COLORS[idx % CIVIC_CHART_COLORS.length],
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
                  style={{ backgroundColor: CIVIC_CHART_COLORS[idx % CIVIC_CHART_COLORS.length] }}
                />
                <span className="text-xl font-bold text-[#0F172A] tabular-nums">{item.count}</span>
              </div>
              <div className="text-xs text-[#64748B] leading-snug">{item.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
