// Bangkok province boundary, outside-mask and the 50 districts (เขต) from OSM via Overpass.
import * as turf from '@turf/turf';
import { overpass, relationToGeometry, round6, writeJson } from './lib/osm.mjs';

const Q = `[out:json][timeout:180];
rel(92277)->.bkk;
.bkk out geom;
.bkk map_to_area->.a;
rel(area.a)["boundary"="administrative"]["admin_level"="6"];
out geom;`;

console.log('01-boundaries: querying Overpass');
const json = await overpass(Q);
const bkkRel = json.elements.find((e) => e.id === 92277);
const bkkGeom = relationToGeometry(bkkRel);
const bkk = turf.simplify(turf.feature(bkkGeom), { tolerance: 0.00009, highQuality: true }); // ~10 m
bkk.properties = { name_th: bkkRel.tags['name:th'] || bkkRel.tags.name, name_en: bkkRel.tags['name:en'] || 'Bangkok' };
writeJson('data/bkk-boundary.geojson', round6(turf.featureCollection([bkk])));

// Mask: big box with Bangkok outer ring(s) as holes.
const box = [[99.5, 13.0], [101.8, 13.0], [101.8, 14.5], [99.5, 14.5], [99.5, 13.0]];
const outers = bkk.geometry.type === 'Polygon' ? [bkk.geometry.coordinates[0]] : bkk.geometry.coordinates.map((p) => p[0]);
const holes = outers.map((r) => r.slice().reverse()); // holes clockwise
writeJson('data/bkk-mask.geojson', round6(turf.featureCollection([turf.polygon([box, ...holes], { name: 'outside-bangkok' })])));

// Districts: admin_level 6 relations whose representative point lies inside Bangkok.
const rels = json.elements.filter((e) => e.type === 'relation' && e.id !== 92277 && e.tags?.admin_level === '6');
const districts = [];
for (const r of rels) {
  let g;
  try { g = relationToGeometry(r); } catch (e) { console.warn('  skip', r.id, e.message); continue; }
  const f = turf.feature(g);
  if (!turf.booleanPointInPolygon(turf.pointOnFeature(f), bkkGeom)) continue;
  const raw = r.tags['name:th'] || r.tags.name;
  const s = turf.simplify(f, { tolerance: 0.000135, highQuality: true }); // ~15 m
  s.properties = {
    id: `osm-r${r.id}`,
    name_th: raw.replace(/^เขต\s*/, ''),
    name_en: (r.tags['name:en'] || '').replace(/\s+District$/i, ''),
  };
  districts.push(s);
}
districts.sort((a, b) => a.properties.name_en.localeCompare(b.properties.name_en));
console.log(`  districts found: ${districts.length}`);
if (districts.length !== 50) throw new Error(`expected 50 districts, got ${districts.length}: ${districts.map((d) => d.properties.name_th).join(', ')}`);
writeJson('data/bkk-districts.geojson', round6(turf.featureCollection(districts)));

const labels = districts.map((d) => {
  let p = turf.centerOfMass(d);
  if (!turf.booleanPointInPolygon(p, d)) p = turf.pointOnFeature(d);
  return turf.point(p.geometry.coordinates, { ...d.properties });
});
writeJson('data/bkk-district-labels.geojson', round6(turf.featureCollection(labels)));
console.log('  sample:', districts.slice(0, 3).map((d) => d.properties));
