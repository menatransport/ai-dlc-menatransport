"use client";

import { useEffect, useRef } from "react";
import type maplibregl from "maplibre-gl";
import { useApp, useView } from "@/lib/store";
import { MAX_BOUNDS, districtNameExpr, nameExpr } from "@/lib/map-style";
import { bboxOf, fitPanelBounds, prefersReducedMotion, viewPadding, type CaseGeo } from "@/lib/geo";

/**
 * Keeps the map in step with app state.
 * The map's own padding always mirrors the floating panels (viewPadding), so every camera move
 * centres content in the free area. Effect order matters: padding first, fly second.
 */
export function MapSync({ map, geo }: { map: maplibregl.Map; geo: Record<string, CaseGeo> }) {
  const flyReq = useApp((s) => s.flyReq);
  const lang = useApp((s) => s.lang);
  const fs = useApp((s) => s.fs);
  const { showPop } = useView();
  const first = useRef(true);
  const showRef = useRef(showPop);

  useEffect(() => {
    showRef.current = showPop;
    if (first.current) {
      first.current = false;
      return;
    }
    const raf = requestAnimationFrame(() => {
      map.easeTo({ padding: viewPadding(showPop), duration: prefersReducedMotion() ? 0 : 250 });
    });
    return () => cancelAnimationFrame(raf);
  }, [map, showPop, fs]);

  useEffect(() => {
    if (!flyReq) return;
    const bb = bboxOf([geo[flyReq.id].geometry]);
    if (!bb) return;
    // a frame later the detail card has laid out, so the measured padding is right
    const raf = requestAnimationFrame(() => {
      map.setPadding(viewPadding(true));
      map.fitBounds(bb, { padding: 48, maxZoom: 15.2, duration: prefersReducedMotion() ? 0 : 900 });
    });
    return () => cancelAnimationFrame(raf);
  }, [map, geo, flyReq]);

  useEffect(() => {
    const onResize = () => {
      map.setPadding(viewPadding(showRef.current));
      fitPanelBounds(map, MAX_BOUNDS);
    };
    // padding changes with the detail card and the allowed pan area shrinks/grows with zoom
    const onView = () => fitPanelBounds(map, MAX_BOUNDS);
    window.addEventListener("resize", onResize);
    map.on("zoom", onView);
    map.on("moveend", onView);
    onView();
    return () => {
      window.removeEventListener("resize", onResize);
      map.off("zoom", onView);
      map.off("moveend", onView);
    };
  }, [map]);

  useEffect(() => {
    for (const id of ["road-label", "water-label"]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "text-field", nameExpr(lang));
    }
    if (map.getLayer("district-label")) map.setLayoutProperty("district-label", "text-field", districtNameExpr(lang));
  }, [map, lang]);

  return null;
}
