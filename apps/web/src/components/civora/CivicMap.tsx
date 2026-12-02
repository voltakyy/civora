"use client";

import dynamic from "next/dynamic";
import type { MapMarkerPoint } from "./CivicMapInner";

const CivicMapInner = dynamic(() => import("./CivicMapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-xl border border-[#E2E9E6] bg-[#E8F4F1]/60 flex items-center justify-center text-sm text-[#586970]">
      Memuat peta geospasial OpenStreetMap...
    </div>
  ),
});

export type { MapMarkerPoint };
export { CivicMapInner as CivicMap };
