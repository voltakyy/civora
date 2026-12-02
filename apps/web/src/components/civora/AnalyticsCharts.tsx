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

const OCEAN_COLORS = ["#153B50", "#167D83", "#70B7A5", "#247BA0", "#27845B", "#E8A23A"];

export function AnalyticsCharts({ data }: { data: AnalyticsOverview }) {
  const statusData = (data.by_status || []).map((s) => ({
    name: STATUS_LABELS[s.name as keyof typeof STATUS_LABELS] || s.name,
    count: s.count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="civic-card p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172D38]">Distribusi Laporan per Kategori</h3>
          <p className="text-xs text-[#586970]">
            Menunjukkan konsentrasi kebutuhan wilayah berdasarkan laporan warga.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.by_category || []}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E6" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#586970" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 11, fill: "#172D38" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E9E6",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" name="Jumlah Laporan" radius={[0, 6, 6, 0]}>
                {(data.by_category || []).map((_, index) => (
                  <Cell key={index} fill={OCEAN_COLORS[index % OCEAN_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="civic-card p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172D38]">Tren Laporan &amp; Penyelesaian</h3>
          <p className="text-xs text-[#586970]">
            Perbandingan laporan masuk vs. diselesaikan per bulan.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.monthly_trend || []}
              margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#586970" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#586970" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E9E6",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="submitted" name="Laporan Masuk" fill="#153B50" radius={[6, 6, 0, 0]} />
              <Bar dataKey="resolved" name="Selesai" fill="#27845B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="civic-card p-6 lg:col-span-2">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172D38]">Komposisi Status Penanganan</h3>
          <p className="text-xs text-[#586970]">
            Status terbuka secara real-time di CIVORA Transparency.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {statusData.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-[#E2E9E6] bg-[#F9FAF8] p-3.5 text-center"
            >
              <div className="text-2xl font-bold text-[#153B50] tabular-nums">{item.count}</div>
              <div className="text-xs text-[#586970] mt-1 leading-snug">{item.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
