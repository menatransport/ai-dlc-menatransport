// Copies the data-build output into public/ so Next serves it:
//   ../data-build/out/tiles/* -> public/tiles/*   (PMTiles, gitignored)
//   ../data-build/out/data/*  -> public/data/*    (GeoJSON)
// Missing sources are fine: the app falls back to boundary-less ground + straight case lines.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import union from "@turf/union";
import { featureCollection } from "@turf/helpers";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const out = resolve(web, "..", "data-build", "out");

const pairs = [
  [join(out, "tiles"), join(web, "public", "tiles")],
  [join(out, "data"), join(web, "public", "data")],
];

let copied = 0;
let skipped = 0;
for (const [src, dst] of pairs) {
  if (!existsSync(src)) {
    console.warn(`[sync-data] ${src} not found, skipping`);
    continue;
  }
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    const from = join(src, name);
    const st = statSync(from);
    if (!st.isFile()) continue;
    if (dst.endsWith("tiles") && !name.endsWith(".pmtiles")) continue;
    const to = join(dst, name);
    // big .pmtiles: only copy when size or mtime changed
    if (existsSync(to)) {
      const dt = statSync(to);
      if (dt.size === st.size && dt.mtimeMs >= st.mtimeMs) {
        skipped++;
        continue;
      }
    }
    copyFileSync(from, to);
    copied++;
    console.log(`[sync-data] ${name} (${(st.size / 1048576).toFixed(1)} MB)`);
  }
}
console.log(`[sync-data] done: ${copied} copied, ${skipped} up to date`);

// Outline + mask from the union of the 50 districts. The OSM boundary relation carries a
// strip of sea down to 13.2°N; the districts stop at the coast, which is what the map should show.
const districtsPath = join(web, "public", "data", "bkk-districts.geojson");
const outlinePath = join(web, "public", "data", "bkk-outline.geojson");
const maskPath = join(web, "public", "data", "bkk-outline-mask.geojson");
if (existsSync(districtsPath)) {
  const fresh =
    existsSync(outlinePath) && existsSync(maskPath) && statSync(outlinePath).mtimeMs >= statSync(districtsPath).mtimeMs;
  if (!fresh) {
    const districts = JSON.parse(readFileSync(districtsPath, "utf8"));
    const merged = union(featureCollection(districts.features));
    // keep exterior rings only: Bangkok has no real holes, slivers between districts would read as specks
    const polys = merged.geometry.type === "Polygon" ? [merged.geometry.coordinates] : merged.geometry.coordinates;
    const exteriors = polys.map((p) => p[0]).filter((ring) => ring.length > 20);
    const outline = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { name_th: "กรุงเทพมหานคร", name_en: "Bangkok", source: "union of bkk-districts" },
          geometry: exteriors.length === 1 ? { type: "Polygon", coordinates: [exteriors[0]] } : { type: "MultiPolygon", coordinates: exteriors.map((r) => [r]) },
        },
      ],
    };
    const box = [[99.5, 12.8], [101.8, 12.8], [101.8, 14.6], [99.5, 14.6], [99.5, 12.8]];
    const mask = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { name: "outside-bangkok" },
          // holes wound opposite to the shell
          geometry: { type: "Polygon", coordinates: [box, ...exteriors.map((r) => [...r].reverse())] },
        },
      ],
    };
    writeFileSync(outlinePath, JSON.stringify(outline));
    writeFileSync(maskPath, JSON.stringify(mask));
    console.log(`[sync-data] outline from districts: ${exteriors.length} ring(s), ${exteriors.reduce((a, r) => a + r.length, 0)} vertices`);
  }
}
