"use client";

import { useEffect } from "react";
import type maplibregl from "maplibre-gl";
import {
  TerraDraw,
  TerraDrawLineStringMode,
  TerraDrawPolygonMode,
  TerraDrawSelectMode,
  type GeoJSONStoreFeatures,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { loadDrawn, useDraw } from "@/lib/draw-store";

const INK = "#111827";
const WHITE = "#ffffff";

const editable = {
  feature: {
    draggable: true,
    coordinates: { midpoints: true, draggable: true, deletable: true },
  },
};

/** Terra Draw on the MapLibre canvas: inspect-a-segment lines and dig-area polygons, snapped to vertices. */
export function DrawControl({ map }: { map: maplibregl.Map }) {
  useEffect(() => {
    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      modes: [
        new TerraDrawLineStringMode({
          snapping: { toCoordinate: true },
          styles: {
            lineStringColor: INK,
            lineStringWidth: 3,
            closingPointColor: WHITE,
            closingPointOutlineColor: INK,
            closingPointWidth: 5,
            closingPointOutlineWidth: 2,
            snappingPointColor: INK,
            snappingPointOutlineColor: WHITE,
          },
        }),
        new TerraDrawPolygonMode({
          snapping: { toCoordinate: true },
          styles: {
            fillColor: INK,
            fillOpacity: 0.08,
            outlineColor: INK,
            outlineWidth: 2,
            closingPointColor: WHITE,
            closingPointOutlineColor: INK,
            closingPointWidth: 5,
            closingPointOutlineWidth: 2,
            snappingPointColor: INK,
            snappingPointOutlineColor: WHITE,
          },
        }),
        new TerraDrawSelectMode({
          flags: { linestring: editable, polygon: editable },
          styles: {
            selectedLineStringColor: "#E0431A",
            selectedLineStringWidth: 4,
            selectedPolygonColor: "#E0431A",
            selectedPolygonFillOpacity: 0.1,
            selectedPolygonOutlineColor: "#E0431A",
            selectionPointColor: WHITE,
            selectionPointOutlineColor: "#E0431A",
            midPointColor: WHITE,
            midPointOutlineColor: INK,
          },
        }),
      ],
    });
    draw.start();

    const saved = loadDrawn();
    if (saved.length) {
      const res = draw.addFeatures(saved as GeoJSONStoreFeatures[]);
      if (res.some((r) => !r.valid)) console.warn("Some saved drawings were invalid and skipped", res);
    }

    const st = useDraw.getState();
    st.setDraw(draw);
    st.sync();

    const onFinish = () => useDraw.getState().sync();
    const onChange = (_ids: unknown, type: string) => {
      if (type === "delete" || type === "update") useDraw.getState().sync();
    };
    draw.on("finish", onFinish);
    draw.on("change", onChange);

    return () => {
      draw.off("finish", onFinish);
      draw.off("change", onChange);
      useDraw.setState({ draw: null, mode: "static" });
      try {
        draw.stop();
      } catch {
        /* map already removed */
      }
    };
  }, [map]);

  return null;
}
