"use client";

import { create } from "zustand";
import type { TerraDraw, GeoJSONStoreFeatures } from "terra-draw";
import turfLength from "@turf/length";
import turfArea from "@turf/area";

export type DrawMode = "static" | "linestring" | "polygon" | "select";

export const DRAW_KEY = "bkk-xray:drawn-v1";

interface DrawState {
  draw: TerraDraw | null;
  mode: DrawMode;
  features: GeoJSONStoreFeatures[];
  setDraw: (d: TerraDraw | null) => void;
  setMode: (m: DrawMode) => void;
  sync: () => void;
  remove: (id: string | number) => void;
  clear: () => void;
}

const finished = (d: TerraDraw) =>
  d
    .getSnapshot()
    .filter(
      (f) =>
        (f.properties.mode === "linestring" || f.properties.mode === "polygon") &&
        !f.properties.currentlyDrawing,
    );

export function saveDrawn(features: GeoJSONStoreFeatures[]) {
  try {
    localStorage.setItem(DRAW_KEY, JSON.stringify(features));
  } catch {
    /* private mode / storage blocked: drawing still works for this session */
  }
}

export function loadDrawn(): GeoJSONStoreFeatures[] {
  try {
    const raw = localStorage.getItem(DRAW_KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export const useDraw = create<DrawState>((set, get) => ({
  draw: null,
  mode: "static",
  features: [],
  setDraw: (draw) => set({ draw }),
  setMode: (mode) => {
    const d = get().draw;
    if (!d) return;
    d.setMode(mode);
    set({ mode });
  },
  sync: () => {
    const d = get().draw;
    if (!d) return;
    const features = finished(d);
    set({ features });
    saveDrawn(features);
  },
  remove: (id) => {
    const d = get().draw;
    if (!d) return;
    // leave select mode first so a selected feature can be removed cleanly
    if (get().mode === "select") d.setMode("select");
    d.removeFeatures([id]);
    get().sync();
  },
  clear: () => {
    const d = get().draw;
    if (!d) return;
    d.clear();
    get().sync();
  },
}));

export function measure(f: GeoJSONStoreFeatures) {
  if (f.geometry.type === "LineString") return { kind: "line" as const, m: turfLength(f, { units: "kilometers" }) * 1000 };
  if (f.geometry.type === "Polygon") return { kind: "poly" as const, m: turfArea(f) };
  return { kind: "other" as const, m: 0 };
}

export function fmtLength(m: number) {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m).toLocaleString("en-US")} m`;
}

export function fmtArea(m2: number, th: boolean) {
  const base = m2 >= 1e6 ? `${(m2 / 1e6).toFixed(2)} km²` : `${Math.round(m2).toLocaleString("en-US")} m²`;
  // 1 rai = 1,600 m²: the unit Bangkok agencies use for land
  return th ? `${base} · ${(m2 / 1600).toFixed(2)} ไร่` : base;
}

export function exportGeoJSON(features: GeoJSONStoreFeatures[]) {
  const fc = {
    type: "FeatureCollection",
    features: features.map((f, i) => {
      const m = measure(f);
      return {
        type: "Feature",
        id: f.id,
        geometry: f.geometry,
        properties: {
          index: i + 1,
          kind: m.kind === "line" ? "road_segment" : "dig_area",
          ...(m.kind === "line" ? { length_m: Math.round(m.m) } : { area_m2: Math.round(m.m) }),
        },
      };
    }),
  };
  downloadText(JSON.stringify(fc, null, 2), "bkk-xray-drawn.geojson", "application/geo+json");
}

export function downloadText(text: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
