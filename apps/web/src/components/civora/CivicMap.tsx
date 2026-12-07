"use client";

import dynamic from "next/dynamic";
import type { MapMarkerPoint } from "./CivicMapInner";

const CivicMapInner = dynamic(() => import("./CivicMapInner"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="w-full h-[380px] rounded-xl border border-[#DCE4DB] bg-[#E9F5EE]/75 flex flex-col items-center justify-center gap-2 text-sm text-[#43544B]"
    >
      <span>Memuat peta geospasial OpenStreetMap...</span>
    </div>
  ),
});

export type { MapMarkerPoint };
export { CivicMapInner as CivicMap };
