"use client";

import { useId, useMemo, useState } from "react";
import type { GeoJSONSource } from "maplibre-gl";
import type { Geometry } from "geojson";
import { Search } from "lucide-react";
import { CASES, RISK_C, caseNo, loc, searchText, visibleCases } from "@/lib/cases";
import { useApp, useT } from "@/lib/store";
import { PICK_SRC, PM, ROAD_HIT } from "@/lib/map-style";
import { bboxOf, prefersReducedMotion } from "@/lib/geo";
import { cn } from "@/lib/utils";

type Result =
  | { kind: "case"; key: string; label: string; sub: string; color: string; id: string }
  | { kind: "district"; key: string; label: string; sub: string; id: string }
  | { kind: "road"; key: string; label: string; sub: string; geoms: Geometry[] };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function SearchBox() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const map = useApp((s) => s.map);
  const districts = useApp((s) => s.districts);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();

  const results = useMemo<Result[]>(() => {
    const n = norm(q);
    if (!n) return [];
    const out: Result[] = [];
    for (const c of CASES) {
      if (searchText(c).includes(n)) {
        out.push({ kind: "case", key: `c-${c.id}`, id: c.id, label: `${caseNo(c)}. ${loc(c, lang === "th").road} ${loc(c, lang === "th").seg}`, sub: `${t.districtPrefix}${loc(c, lang === "th").district}`, color: RISK_C[c.risk].c });
      }
    }
    for (const f of districts?.features ?? []) {
      const p = f.properties;
      if (norm(p.name_th).includes(n) || norm(p.name_en ?? "").includes(n)) {
        out.push({ kind: "district", key: `d-${p.id}`, id: p.id, label: lang === "th" ? p.name_th : p.name_en, sub: lang === "th" ? p.name_en : p.name_th });
      }
      if (out.filter((r) => r.kind === "district").length >= 5) break;
    }
    // roads: whatever the loaded vector tiles hold
    if (map && n.length >= 2 && map.getSource(PM)) {
      const groups = new Map<string, { label: string; sub: string; geoms: Geometry[] }>();
      // rendered features are the reliable set for what's on screen; source features add nearby tiles
      const feats = [
        ...(map.getLayer(ROAD_HIT) ? map.queryRenderedFeatures({ layers: [ROAD_HIT] }) : []),
        ...map.querySourceFeatures(PM, { sourceLayer: "roads" }),
      ];
      for (const f of feats) {
        const p = f.properties ?? {};
        const nameTh = (p["name:th"] ?? p.name) as string | undefined;
        const nameEn = (p["name:en"] ?? p["pgf:name:en"]) as string | undefined;
        const hay = norm(`${nameTh ?? ""} ${nameEn ?? ""} ${p.ref ?? ""}`);
        if (!nameTh && !nameEn) continue;
        if (!hay.includes(n)) continue;
        const k = String(nameTh ?? nameEn);
        if (!groups.has(k) && groups.size >= 6) continue;
        const g = groups.get(k) ?? {
          label: (lang === "th" ? nameTh ?? nameEn : nameEn ?? nameTh) ?? k,
          sub: (lang === "th" ? nameEn : nameTh) ?? "",
          geoms: [],
        };
        g.geoms.push(f.geometry);
        groups.set(k, g);
      }
      [...groups.entries()].forEach(([k, g]) => out.push({ kind: "road", key: `r-${k}`, ...g }));
    }
    return out;
  }, [q, t, lang, map, districts]);

  const choose = (r: Result) => {
    const app = useApp.getState();
    setOpen(false);
    const dur = prefersReducedMotion() ? 0 : 800;
    if (r.kind === "case") {
      const vis = visibleCases(app).some((c) => c.id === r.id);
      if (!vis) app.clearFilters();
      app.pickCard(r.id);
      setQ("");
      return;
    }
    if (!map) return;
    const pick = map.getSource(PICK_SRC) as GeoJSONSource | undefined;
    if (r.kind === "district") {
      const f = app.districts?.features.find((x) => x.properties.id === r.id);
      const bb = f && bboxOf([f.geometry]);
      if (bb) map.fitBounds(bb, { padding: 40, duration: dur });
      pick?.setData({ type: "FeatureCollection", features: [] });
    } else {
      const bb = bboxOf(r.geoms);
      if (bb) map.fitBounds(bb, { padding: 48, maxZoom: 16, duration: dur });
      pick?.setData({ type: "FeatureCollection", features: r.geoms.map((g) => ({ type: "Feature", properties: {}, geometry: g })) });
    }
  };

  const groupLabel = { case: t.sResCases, district: t.sResDistricts, road: t.sResRoads };
  const showList = open && norm(q).length > 0;
  const activeKey = results[active]?.key;

  return (
    <div className="relative min-w-0 mob:flex-[1_1_100%] desk:min-w-[260px]">
      <label className="flex h-10 items-center gap-2 rounded-[10px] border border-line-2 bg-panel px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
        <Search className="size-4 flex-none text-muted-foreground" aria-hidden />
        <span className="sr-only">{t.search}</span>
        <input
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && activeKey ? `${listId}-${activeKey}` : undefined}
          aria-autocomplete="list"
          placeholder={t.search}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className="min-w-0 flex-1 border-0 bg-transparent text-[.88rem] text-ink outline-0 placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:cursor-pointer"
        />
      </label>
      {showList && (
        <div
          id={listId}
          role="listbox"
          aria-label={t.search}
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-20 max-h-[60vh] overflow-auto rounded-[14px] border border-line bg-white p-1.5 shadow-[0_10px_32px_rgba(17,24,39,.14)] desk:min-w-[360px]"
        >
          {results.length === 0 && <p className="m-0 px-3 py-3 text-[.8rem] text-muted-foreground">{t.sNone}</p>}
          {results.map((r, i) => {
            const head = i === 0 || results[i - 1].kind !== r.kind;
            return (
              <div key={r.key}>
                {head && (
                  <div className="px-3 pt-2 pb-1 text-[.66rem] font-bold tracking-[.06em] text-muted-foreground uppercase" aria-hidden>
                    {groupLabel[r.kind]}
                  </div>
                )}
                <div
                  id={`${listId}-${r.key}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(r)}
                  className={cn(
                    "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-1.5",
                    i === active && "bg-hover",
                  )}
                >
                  {r.kind === "case" ? (
                    <span className="size-2 flex-none rounded-full" style={{ background: r.color }} />
                  ) : (
                    <span className={cn("size-2 flex-none border border-faint", r.kind === "road" ? "rounded-[2px]" : "rounded-full")} />
                  )}
                  <span className="flex min-w-0 flex-col leading-snug">
                    <span className="truncate text-[.84rem] font-semibold text-ink">{r.label}</span>
                    {r.sub && <span className="truncate text-[.72rem] text-muted-foreground">{r.sub}</span>}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
