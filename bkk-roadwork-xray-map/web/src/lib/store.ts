"use client";

import { create } from "zustand";
import type { Map as MLMap } from "maplibre-gl";
import type { FeatureCollection, MultiPolygon, Point, Polygon } from "geojson";
import { DICT, type Lang } from "./i18n";
import {
  CASES,
  type Agency,
  type FilterType,
  type Risk,
  visibleCases,
} from "./cases";

export type DialogKey = "" | "filter" | "dash" | "upload";
export type FontSize = 14 | 16 | 18;
export type Fy = "fy69" | "fy70";

export interface DistrictProps {
  id: string;
  name_th: string;
  name_en: string;
}

interface State {
  lang: Lang;
  fs: FontSize;
  fy: Fy;
  filter: FilterType;
  risks: Record<Risk, boolean>;
  layers: Record<Agency, boolean>;
  sel: string;
  pop: boolean;
  dlg: DialogKey;
  drawOpen: boolean;
  /** bumps whenever the user picks a case and the map should fly to it */
  flyReq: { id: string; n: number } | null;
  map: MLMap | null;
  districts: FeatureCollection<Polygon | MultiPolygon, DistrictProps> | null;
  districtLabels: FeatureCollection<Point, DistrictProps> | null;
  tilesReady: boolean;

  setLang: (l: Lang) => void;
  setFs: (s: FontSize) => void;
  setFy: (f: Fy) => void;
  setFilter: (f: FilterType) => void;
  toggleRisk: (r: Risk) => void;
  toggleLayer: (a: Agency) => void;
  clearFilters: () => void;
  /** marker behaviour: picking the open case again closes the detail */
  pickMarker: (id: string) => void;
  /** card behaviour: always opens the detail */
  pickCard: (id: string) => void;
  closePop: () => void;
  openDlg: (d: DialogKey) => void;
  setDrawOpen: (v: boolean) => void;
  setMap: (m: MLMap | null) => void;
  setGeo: (p: Partial<Pick<State, "districts" | "districtLabels" | "tilesReady">>) => void;
}

const allRisks = { high: true, mid: true, low: true };
const allLayers = { bma: true, water: true, power: true, telecom: true };

export const useApp = create<State>((set, get) => ({
  lang: "th",
  fs: 14,
  fy: "fy69",
  filter: "all",
  risks: { ...allRisks },
  layers: { ...allLayers },
  sel: "A",
  pop: true,
  dlg: "",
  drawOpen: false,
  flyReq: null,
  map: null,
  districts: null,
  districtLabels: null,
  tilesReady: false,

  setLang: (lang) => set({ lang }),
  setFs: (fs) => set({ fs }),
  setFy: (fy) => set({ fy }),
  setFilter: (filter) => set({ filter }),
  toggleRisk: (r) => set((s) => ({ risks: { ...s.risks, [r]: !s.risks[r] } })),
  toggleLayer: (a) => set((s) => ({ layers: { ...s.layers, [a]: !s.layers[a] } })),
  clearFilters: () => set({ filter: "all", risks: { ...allRisks }, layers: { ...allLayers } }),
  pickMarker: (id) => {
    const s = get();
    const pop = !(s.pop && s.sel === id);
    set({ sel: id, pop, flyReq: pop ? { id, n: (s.flyReq?.n ?? 0) + 1 } : s.flyReq });
  },
  pickCard: (id) => set((s) => ({ sel: id, pop: true, flyReq: { id, n: (s.flyReq?.n ?? 0) + 1 } })),
  closePop: () => set({ pop: false }),
  openDlg: (dlg) => set({ dlg }),
  setDrawOpen: (drawOpen) => set({ drawOpen }),
  setMap: (map) => set({ map }),
  setGeo: (p) => set(p),
}));

export const useT = () => DICT[useApp((s) => s.lang)];

/** visible cases + the effective selection (falls back to the first visible case, as in the design) */
export function useView() {
  const filter = useApp((s) => s.filter);
  const risks = useApp((s) => s.risks);
  const layers = useApp((s) => s.layers);
  const sel = useApp((s) => s.sel);
  const pop = useApp((s) => s.pop);
  const visible = visibleCases({ filter, risks, layers });
  const selId = visible.some((c) => c.id === sel) ? sel : (visible[0]?.id ?? null);
  const selCase = CASES.find((c) => c.id === selId) ?? null;
  return { visible, selId, selCase, showPop: !!selCase && pop };
}
