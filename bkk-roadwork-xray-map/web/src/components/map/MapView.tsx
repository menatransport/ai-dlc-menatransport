"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Protocol } from "pmtiles";
import type { FeatureCollection, Geometry } from "geojson";
import { useApp, useT, type DistrictProps } from "@/lib/store";
import { BKK_BOUNDS, MAX_BOUNDS, buildStyle } from "@/lib/map-style";
import { fetchJson, probeTiles, resolveCaseGeo, viewPadding, type CaseGeo } from "@/lib/geo";
import { CaseOverlay } from "./CaseOverlay";
import { RoadInspector } from "./RoadInspector";
import { DrawControl } from "./DrawControl";
import { MapSync } from "./MapSync";

let protocolAdded = false;

type GeoFC = FeatureCollection<Geometry, Record<string, unknown>>;

export default function MapView() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMapLocal] = useState<maplibregl.Map | null>(null);
  const [caseGeo, setCaseGeo] = useState<Record<string, CaseGeo> | null>(null);
  const [notices, setNotices] = useState<{ tiles: boolean; data: boolean }>({ tiles: false, data: false });

  useEffect(() => {
    if (!protocolAdded) {
      maplibregl.addProtocol("pmtiles", new Protocol().tile);
      protocolAdded = true;
    }
    let cancelled = false;
    let m: maplibregl.Map | null = null;
    const app = useApp.getState();

    (async () => {
      // outline + mask come from the district union (see scripts/sync-data.mjs); the raw OSM
      // boundary includes a strip of sea, so it is only a fallback
      const [tilesUrl, mask, boundary, districts, labels, cases] = await Promise.all([
        probeTiles(),
        fetchJson<GeoFC>("/data/bkk-outline-mask.geojson").then((d) => d ?? fetchJson<GeoFC>("/data/bkk-mask.geojson")),
        fetchJson<GeoFC>("/data/bkk-outline.geojson").then((d) => d ?? fetchJson<GeoFC>("/data/bkk-boundary.geojson")),
        fetchJson<GeoFC>("/data/bkk-districts.geojson"),
        fetchJson<GeoFC>("/data/bkk-district-labels.geojson"),
        fetchJson<GeoFC>("/data/cases.geojson"),
      ]);
      if (cancelled || !ref.current) return;

      const { geo } = resolveCaseGeo(cases);
      m = new maplibregl.Map({
        container: ref.current,
        style: buildStyle({ lang: app.lang, tilesUrl }),
        center: [100.56, 13.74],
        zoom: 10,
        maxBounds: MAX_BOUNDS,
        minZoom: 9.5,
        maxZoom: 18,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
      });
      m.touchZoomRotate.disableRotation();
      m.keyboard.disableRotation();
      // panel-aware padding lives on the map itself; fit Bangkok inside what's left
      m.setPadding(viewPadding(app.pop));
      m.fitBounds(BKK_BOUNDS, { padding: 8, animate: false });

      m.on("load", () => {
        if (cancelled || !m) return;
        const setData = (id: string, d: GeoFC | null) => d && (m!.getSource(id) as GeoJSONSource).setData(d);
        setData("mask", mask);
        setData("boundary", boundary);
        setData("districts", districts);
        setData("district-labels", labels);
        app.setGeo({
          districts: districts as unknown as FeatureCollection<never, DistrictProps>,
          districtLabels: labels as unknown as FeatureCollection<never, DistrictProps>,
          tilesReady: !!tilesUrl,
        });
        setCaseGeo(geo);
        setNotices({ tiles: !tilesUrl, data: !boundary || !districts });
        setMapLocal(m);
        app.setMap(m);
        if (process.env.NODE_ENV !== "production") (window as unknown as { __map?: maplibregl.Map }).__map = m;
      });
    })();

    return () => {
      cancelled = true;
      useApp.getState().setMap(null);
      m?.remove();
    };
  }, []);

  return (
    <div className="absolute inset-0">
      <div ref={ref} className="h-full w-full" role="region" aria-label={t.mapAria} />
      {map && caseGeo && (
        <>
          <CaseOverlay map={map} geo={caseGeo} />
          <RoadInspector map={map} />
          <DrawControl map={map} />
          <MapSync map={map} geo={caseGeo} />
        </>
      )}
      {(notices.tiles || notices.data) && (
        <div className="pointer-events-none absolute top-4 left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center gap-1.5 mob:top-[4.5rem] mob:w-[calc(100%-32px)] desk:left-[calc(50%+40px)]">
          {notices.tiles && <Notice>{t.noTiles}</Notice>}
          {notices.data && <Notice>{t.noData}</Notice>}
        </div>
      )}
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="m-0 max-w-[30rem] rounded-full border border-line bg-white/95 px-3 py-1 text-center text-[.72rem] text-ink-3 shadow-[0_2px_8px_rgba(17,24,39,.08)]"
    >
      {children}
    </p>
  );
}
