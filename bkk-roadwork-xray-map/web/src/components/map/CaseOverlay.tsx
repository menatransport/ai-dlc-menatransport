"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import maplibregl, { type GeoJSONSource } from "maplibre-gl";
import { CASES, RISK_C, caseNo, loc } from "@/lib/cases";
import { useApp, useView } from "@/lib/store";
import { CASE_SRC } from "@/lib/map-style";
import type { CaseGeo } from "@/lib/geo";

// DOM owned by MapLibre markers, styled imperatively
// MapLibre makes the marker wrapper a focusable "Map marker" button; our pill is the real button
function unwrapMarker(el: HTMLElement) {
  el.removeAttribute("role");
  el.removeAttribute("aria-label");
  el.removeAttribute("tabindex");
}

function styleMarker(el: HTMLElement, visible: boolean, selected: boolean) {
  el.style.display = visible ? "" : "none";
  el.style.zIndex = selected ? "2" : "1";
}

/** Case segments (GL line layer) + pill markers (HTML), following the design's selection rules. */
export function CaseOverlay({ map, geo }: { map: maplibregl.Map; geo: Record<string, CaseGeo> }) {
  const { visible, selId } = useView();
  const pickMarker = useApp((s) => s.pickMarker);
  const th = useApp((s) => s.lang) === "th";
  const visIds = visible.map((c) => c.id).join(",");

  // segment layer: selected = 12 / 1, others = 8 / .55, filtered out = hidden
  useEffect(() => {
    const ids = visIds.split(",");
    const src = map.getSource(CASE_SRC) as GeoJSONSource | undefined;
    src?.setData({
      type: "FeatureCollection",
      features: CASES.map((c) => {
        const vis = ids.includes(c.id);
        const on = c.id === selId;
        return {
          type: "Feature",
          id: caseNo(c),
          geometry: geo[c.id].geometry,
          properties: { id: c.id, c: RISK_C[c.risk].c, w: on ? 12 : 8, o: vis ? (on ? 1 : 0.55) : 0 },
        };
      }),
    });
  }, [map, geo, visIds, selId]);

  // one marker element per case, created once; React renders into it through a portal
  const [els] = useState(() =>
    Object.fromEntries(
      CASES.map((c) => {
        const el = document.createElement("div");
        el.className = "case-marker";
        return [c.id, el];
      }),
    ),
  );

  useEffect(() => {
    const markers = CASES.map((c) => {
      const mk = new maplibregl.Marker({ element: els[c.id], anchor: "center" }).setLngLat(geo[c.id].center).addTo(map);
      unwrapMarker(els[c.id]);
      return mk;
    });
    return () => markers.forEach((mk) => mk.remove());
  }, [map, geo, els]);

  useEffect(() => {
    const ids = visIds.split(",");
    for (const c of CASES) {
      styleMarker(els[c.id], ids.includes(c.id), c.id === selId);
    }
  }, [els, visIds, selId]);

  return (
    <>
      {CASES.map((c) => {
        const on = c.id === selId;
        return createPortal(
          <button
            type="button"
            className="mk flex h-[30px] items-center gap-1.5 rounded-full pr-2.5 pl-1.5 text-[12px] font-semibold whitespace-nowrap shadow-[0_2px_8px_rgba(17,24,39,.12)]"
            style={{
              border: on ? "2px solid #111827" : "1px solid #E3E5E0",
              background: on ? "#111827" : "#FFFFFF",
              color: on ? "#FFFFFF" : "#111827",
            }}
            aria-label={`${loc(c, th).road} ${loc(c, th).seg}`}
            aria-pressed={on}
            onClick={(e) => {
              e.stopPropagation();
              pickMarker(c.id);
            }}
          >
            <span
              className="flex size-[18px] items-center justify-center rounded-full text-[10px] font-bold text-white"
              style={{ background: RISK_C[c.risk].c }}
            >
              {caseNo(c)}
            </span>
            {loc(c, th).road}
          </button>,
          els[c.id],
          c.id,
        );
      })}
    </>
  );
}
