"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STATUS_LABELS } from "@/lib/format";
import { ReportStatus } from "@/lib/types";

export interface MapMarkerPoint {
  id: string;
  tracking_code?: string;
  title: string;
  subtitle?: string;
  status?: ReportStatus;
  latitude: number;
  longitude: number;
  href?: string;
}

const STATUS_COLORS: Record<string, string> = {
  submitted: "#586970",
  under_review: "#E8A23A",
  verified: "#167D83",
  forwarded_to_authority: "#247BA0",
  in_progress: "#153B50",
  resolved: "#27845B",
  rejected: "#D85C5C",
};

function createPinIcon(color: string, isPicker = false) {
  const size = isPicker ? 26 : 20;
  return L.divIcon({
    className: "civora-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(21,59,80,0.35);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function CivicMapInner({
  markers = [],
  center = [-7.025, 110.435],
  zoom = 12,
  heightClass = "h-[380px]",
  pickerMode = false,
  selectedPos,
  onPickLocation,
  onMarkerClick,
}: {
  markers?: MapMarkerPoint[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  pickerMode?: boolean;
  selectedPos?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  onMarkerClick?: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    if (pickerMode && onPickLocation) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onPickLocation(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      pickerMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markers.forEach((m) => {
      const color = (m.status && STATUS_COLORS[m.status]) || "#167D83";
      const marker = L.marker([m.latitude, m.longitude], {
        icon: createPinIcon(color),
      });
      const statusText = m.status ? STATUS_LABELS[m.status] : "";
      const html = `
        <div style="min-width:180px;font-family:Inter,sans-serif;">
          ${m.tracking_code ? `<div style="font-size:10px;font-weight:700;color:#167D83;letter-spacing:0.04em;">${m.tracking_code}</div>` : ""}
          <div style="font-size:13px;font-weight:700;color:#172D38;margin:2px 0 4px;">${m.title}</div>
          ${m.subtitle ? `<div style="font-size:11px;color:#586970;margin-bottom:4px;">${m.subtitle}</div>` : ""}
          ${statusText ? `<div style="font-size:11px;font-weight:600;color:${color};">${statusText}</div>` : ""}
          ${m.href ? `<a href="${m.href}" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:600;color:#153B50;text-decoration:underline;">Lihat Detail →</a>` : ""}
        </div>
      `;
      marker.bindPopup(html);
      if (onMarkerClick) {
        marker.on("click", () => onMarkerClick(m.id));
      }
      marker.addTo(layer);
    });
  }, [markers, onMarkerClick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickerMode || !selectedPos) return;
    if (pickerMarkerRef.current) {
      pickerMarkerRef.current.setLatLng([selectedPos.lat, selectedPos.lng]);
    } else {
      pickerMarkerRef.current = L.marker([selectedPos.lat, selectedPos.lng], {
        icon: createPinIcon("#153B50", true),
      }).addTo(map);
    }
    map.panTo([selectedPos.lat, selectedPos.lng], { animate: true });
  }, [pickerMode, selectedPos]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#E2E9E6] bg-[#E8F4F1]`}
    />
  );
}
