import type { Feature, FeatureCollection, Geometry, LineString, MultiLineString } from "geojson";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { CASES } from "./cases";
import type { DistrictProps, useApp } from "./store";

export const TILES_PATH = "/tiles/bangkok.pmtiles";

export async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(path);
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

/** true only when the file is there and the server answers range requests (PMTiles needs them) */
export async function probeTiles(): Promise<string | null> {
  try {
    const url = `${window.location.origin}${TILES_PATH}`;
    const r = await fetch(url, { headers: { Range: "bytes=0-126" } });
    if (r.status !== 206 && r.status !== 200) return null;
    const buf = await r.arrayBuffer();
    const magic = new TextDecoder().decode(new Uint8Array(buf.slice(0, 7)));
    return magic === "PMTiles" ? url : null;
  } catch {
    return null;
  }
}

export interface CaseGeo {
  id: string;
  geometry: LineString | MultiLineString;
  center: [number, number];
}

/** case segments from data/cases.geojson, falling back to the hand-placed lines in cases.ts */
export function resolveCaseGeo(fc: FeatureCollection<Geometry, Record<string, unknown>> | null): {
  geo: Record<string, CaseGeo>;
  fromFile: boolean;
} {
  const geo: Record<string, CaseGeo> = {};
  let fromFile = false;
  for (const c of CASES) {
    const f = fc?.features.find((x) => String(x.properties?.id) === c.id);
    const g = f?.geometry;
    if (g && (g.type === "LineString" || g.type === "MultiLineString")) {
      const ctr = f.properties?.center;
      const center =
        Array.isArray(ctr) && ctr.length === 2 ? ([Number(ctr[0]), Number(ctr[1])] as [number, number]) : c.center;
      geo[c.id] = { id: c.id, geometry: g, center };
      fromFile = true;
    } else {
      geo[c.id] = { id: c.id, geometry: { type: "LineString", coordinates: c.line }, center: c.center };
    }
  }
  return { geo, fromFile };
}

export function districtAt(
  lngLat: [number, number],
  districts: ReturnType<typeof useApp.getState>["districts"],
): DistrictProps | null {
  if (!districts) return null;
  for (const f of districts.features) {
    if (booleanPointInPolygon(lngLat, f as Feature<typeof f.geometry>)) return f.properties;
  }
  return null;
}

export function bboxOf(geoms: Geometry[]): [[number, number], [number, number]] | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walk = (c: unknown): void => {
    if (Array.isArray(c) && typeof c[0] === "number") {
      const [x, y] = c as number[];
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    } else if (Array.isArray(c)) c.forEach(walk);
  };
  for (const g of geoms) if ("coordinates" in g) walk(g.coordinates);
  return Number.isFinite(x0) ? [[x0, y0], [x1, y1]] : null;
}

/** map padding that keeps content clear of the floating panels (desktop) */
export function viewPadding(showDetail: boolean) {
  if (typeof window === "undefined" || window.innerWidth < 820) {
    return { top: 64, bottom: 24, left: 24, right: 72 };
  }
  const lcol = document.getElementById("lcol")?.getBoundingClientRect();
  const strip = document.getElementById("case-strip")?.getBoundingClientRect();
  const stage = document.getElementById("map-stage")?.getBoundingClientRect();
  const left = showDetail && lcol && stage ? lcol.right - stage.left + 24 : 72;
  const bottom = strip && stage ? stage.bottom - strip.top + 16 : 140;
  return { top: 72, bottom, left, right: 84 };
}

/**
 * maxBounds grown by the map's padding, so any part of Bangkok can be dragged out from under
 * the floating panels (a fixed MAX_BOUNDS pins the west edge beneath the detail card).
 */
/** breathing room past the province edge on every side, in screen px */
const PAN_MARGIN_PX = 280;

export function fitPanelBounds(map: import("maplibre-gl").Map, base: [[number, number], [number, number]]) {
  const { left = 0, right = 0, top = 0, bottom = 0 } = map.getPadding();
  const extra = PAN_MARGIN_PX;
  const k = 360 / (512 * 2 ** map.getZoom()); // degrees per screen px at this zoom
  const [[w, s], [e, n]] = base;
  map.setMaxBounds([
    [w - (left + extra) * k, s - (bottom + extra) * k],
    [e + (right + extra) * k, n + (top + extra) * k],
  ]);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
