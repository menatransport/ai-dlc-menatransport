"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import maplibregl, { type GeoJSONSource, type MapGeoJSONFeature } from "maplibre-gl";
import type { Feature, Geometry } from "geojson";
import { X } from "lucide-react";
import { useApp, useT } from "@/lib/store";
import { useDraw } from "@/lib/draw-store";
import { CASE_LINE, PICK_SRC, PM, ROAD_HIT } from "@/lib/map-style";
import { districtAt } from "@/lib/geo";
import type { DistrictProps } from "@/lib/store";

interface Pick {
  lngLat: [number, number];
  props: Record<string, unknown>;
  district: DistrictProps | null;
}

const KIND_ORDER = ["highway", "major_road", "medium_road", "minor_road", "other", "path"];
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);

/** Click any road: highlight the whole named road and show its OSM attributes + district. */
export function RoadInspector({ map }: { map: maplibregl.Map }) {
  const [pick, setPick] = useState<Pick | null>(null);
  const [box] = useState(() => document.createElement("div"));
  const [popup] = useState(
    () => new maplibregl.Popup({ closeButton: false, closeOnClick: false, maxWidth: "300px", offset: 10, className: "road-pop" }),
  );

  useEffect(() => {
    popup.setDOMContent(box);
    const drawing = () => {
      const m = useDraw.getState().mode;
      return m === "linestring" || m === "polygon" || m === "select";
    };
    const setPickGeom = (features: Feature<Geometry>[]) =>
      (map.getSource(PICK_SRC) as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features });

    const onClick = (e: maplibregl.MapMouseEvent) => {
      if (drawing()) return;
      // clicks on HTML markers/popups bubble through the map container
      const target = e.originalEvent.target as HTMLElement | null;
      if (target?.closest(".case-marker, .maplibregl-popup")) return;
      const pad = 4;
      const bbox: [maplibregl.PointLike, maplibregl.PointLike] = [
        [e.point.x - pad, e.point.y - pad],
        [e.point.x + pad, e.point.y + pad],
      ];
      const caseHit = map.getLayer(CASE_LINE)
        ? map.queryRenderedFeatures(bbox, { layers: [CASE_LINE] }).find((f) => Number(f.properties.o) > 0)
        : undefined;
      if (caseHit) {
        useApp.getState().pickCard(String(caseHit.properties.id));
        return;
      }
      if (!map.getLayer(ROAD_HIT)) return;
      // prefer named, higher-class roads over the crossings/footways drawn on top of them
      const rank = (f: MapGeoJSONFeature) =>
        (str(f.properties?.name) ? 0 : 10) + Math.max(0, KIND_ORDER.indexOf(String(f.properties?.kind)));
      const hit = map
        .queryRenderedFeatures(bbox, { layers: [ROAD_HIT] })
        .sort((a, b) => rank(a) - rank(b))[0] as MapGeoJSONFeature | undefined;
      if (!hit) {
        setPick(null);
        setPickGeom([]);
        return;
      }
      const p = hit.properties ?? {};
      const name = str(p.name);
      // highlight every loaded piece of the same road, not just the clicked tile fragment
      const same = name
        ? map.querySourceFeatures(PM, {
            sourceLayer: "roads",
            filter: ["all", ["==", ["get", "name"], name], ["==", ["get", "kind"], String(p.kind ?? "")]],
          })
        : [hit];
      setPickGeom(same.map((f) => ({ type: "Feature", properties: {}, geometry: f.geometry })));
      const ll: [number, number] = [e.lngLat.lng, e.lngLat.lat];
      setPick({ lngLat: ll, props: p, district: districtAt(ll, useApp.getState().districts) });
    };

    const enter = () => {
      if (!drawing()) map.getCanvas().style.cursor = "pointer";
    };
    const leave = () => {
      if (!drawing()) map.getCanvas().style.cursor = "";
    };
    map.on("click", onClick);
    map.on("mouseenter", ROAD_HIT, enter);
    map.on("mouseleave", ROAD_HIT, leave);
    map.on("mouseenter", CASE_LINE, enter);
    map.on("mouseleave", CASE_LINE, leave);
    return () => {
      map.off("click", onClick);
      map.off("mouseenter", ROAD_HIT, enter);
      map.off("mouseleave", ROAD_HIT, leave);
      map.off("mouseenter", CASE_LINE, enter);
      map.off("mouseleave", CASE_LINE, leave);
      popup.remove();
    };
  }, [map, box, popup]);

  useEffect(() => {
    if (!pick) {
      popup.remove();
      return;
    }
    popup.setLngLat(pick.lngLat).addTo(map);
    // keep the popover out from under the detail card / case strip
    const pt = map.project(pick.lngLat);
    const { left = 0, bottom = 0 } = map.getPadding();
    const minX = left + 152; // ~half the popover width
    const maxY = map.getCanvas().clientHeight - bottom - 16;
    const dx = Math.min(0, pt.x - minX);
    const dy = Math.max(0, pt.y - maxY);
    if (dx || dy) map.panBy([dx, dy], { duration: 300 });
  }, [map, popup, pick]);

  const close = () => {
    setPick(null);
    (map.getSource(PICK_SRC) as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: [] });
  };

  return createPortal(pick ? <RoadCard pick={pick} onClose={close} /> : null, box);
}

function RoadCard({ pick, onClose }: { pick: Pick; onClose: () => void }) {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const p = pick.props;
  const th = str(p["name:th"]) ?? str(p.name);
  const en = str(p["name:en"]) ?? str(p["pgf:name:en"]);
  const primary = (lang === "th" ? th ?? en : en ?? th) ?? t.roadNoName;
  const secondary = lang === "th" ? (en !== primary ? en : null) : th !== primary ? th : null;
  const kind = str(p.kind);
  const detail = str(p.kind_detail);
  const ref = str(p.ref);
  const d = pick.district;
  const rows: [string, string][] = [
    [t.roadKind, [kind ? (t.kinds[kind] ?? kind) : "—", detail].filter(Boolean).join(" · ")],
    ...(ref ? ([[t.roadRef, ref]] as [string, string][]) : []),
    [t.roadDistrict, d ? (lang === "th" ? d.name_th : d.name_en || d.name_th) : t.outside],
  ];
  return (
    <div className="flex w-[17rem] flex-col gap-2.5 p-3.5 font-sans text-ink">
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[.68rem] font-bold tracking-[.06em] text-muted-foreground uppercase">{t.roadInfo}</span>
          <span className="text-[1rem] leading-tight font-bold">{primary}</span>
          {secondary && <span className="text-[.78rem] text-ink-4">{secondary}</span>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="-mt-1 -mr-1.5 flex size-8 flex-none items-center justify-center rounded-[10px] hover:bg-hover"
        >
          <X className="size-4 text-ink-3" aria-hidden />
        </button>
      </div>
      <dl className="m-0 grid grid-cols-[5.5rem_1fr] gap-x-2.5 gap-y-1 text-[.78rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-soft">{k}</dt>
            <dd className="m-0 font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
