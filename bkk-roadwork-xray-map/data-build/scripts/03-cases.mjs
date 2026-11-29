// Six sample case segments that follow real OSM road geometry.
// Each case = main road (highway trunk/primary/secondary, no *_link) cut between two junctions; a junction is
// where a named side street (soi / crossing road) meets the main road. The line is the shortest oneway-respecting
// path along the main road's ways between the two junctions, so it follows a single carriageway.
import * as turf from '@turf/turf';
import { overpass, round6, writeJson } from './lib/osm.mjs';

const CASES = [
  { id: 'A', road: 'ถนนสุขุมวิท', seg: 'ซ.71 – ซ.101', from: 'ถนนสุขุมวิท 71', to: 'ซอยสุขุมวิท 101' },
  { id: 'B', road: 'ถนนลาดพร้าว', seg: 'ซ.64 – ซ.101 (วังทองหลาง)', from: 'ซอยลาดพร้าว 64', to: 'ถนนลาดพร้าว 101' },
  { id: 'C', road: 'ถนนพหลโยธิน', seg: 'ห้าแยกลาดพร้าว – สะพานควาย', from: 'ถนนลาดพร้าว', to: 'ถนนประดิพัทธ์' },
  { id: 'D', road: 'ถนนพระรามที่ 4', seg: 'สามย่าน – คลองเตย', from: 'ถนนพญาไท', to: 'ถนนรัชดาภิเษก' },
  { id: 'E', road: 'ถนนรามคำแหง', seg: 'ซ.24 – ซ.65', from: 'ซอยรามคำแหง 24', to: 'ซอยรามคำแหง 65' },
  { id: 'F', road: 'ถนนเพชรเกษม', seg: 'ซ.48 – ซ.69', from: 'ซอยเพชรเกษม 48', to: 'ซอยเพชรเกษม 69' },
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mainNames = [...new Set(CASES.map((c) => c.road))];
const sideNames = [...new Set(CASES.flatMap((c) => [c.from, c.to]))];
const Q = `[out:json][timeout:180];
rel(92277);map_to_area->.a;
(
  way(area.a)["highway"~"^(trunk|primary|secondary)$"]["name"~"^(${mainNames.map(esc).join('|')})$"];
  way(area.a)["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|living_street)(_link)?$"]["name"~"^(${sideNames.map(esc).join('|')})$"];
);
out geom;`;

console.log('03-cases: querying Overpass');
const json = await overpass(Q);
const ways = json.elements.filter((e) => e.type === 'way');

const R = 6371008.8;
const dist = (a, b) => {
  const toR = Math.PI / 180, dLat = (b[1] - a[1]) * toR, dLon = (b[0] - a[0]) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * toR) * Math.cos(b[1] * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const features = [];
for (const c of CASES) {
  const main = ways.filter((w) => w.tags.name === c.road && !/_link$/.test(w.tags.highway) && w.tags.area !== 'yes');
  // Directed graph over main-road nodes.
  const coord = new Map();
  const adj = new Map();
  const addEdge = (a, b) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push([b, dist(coord.get(a), coord.get(b))]); };
  for (const w of main) {
    w.nodes.forEach((n, i) => coord.set(n, [w.geometry[i].lon, w.geometry[i].lat]));
    const ow = w.tags.oneway;
    for (let i = 0; i < w.nodes.length - 1; i++) {
      const [a, b] = [w.nodes[i], w.nodes[i + 1]];
      if (ow === '-1') addEdge(b, a);
      else { addEdge(a, b); if (ow !== 'yes' && ow !== 'true' && ow !== '1') addEdge(b, a); }
    }
  }
  // Junction point = main-road node closest to the side street.
  const junction = (name) => {
    const side = ways.filter((w) => w.tags.name === name && !(name === c.road));
    if (!side.length) throw new Error(`${c.id}: side street "${name}" not found`);
    let best = { d: Infinity };
    for (const w of side) for (const g of w.geometry) {
      const p = [g.lon, g.lat];
      for (const [n, q] of coord) { const d = dist(p, q); if (d < best.d) best = { d, n, p: q }; }
    }
    if (best.d > 120) throw new Error(`${c.id}: "${name}" is ${best.d.toFixed(0)} m from ${c.road}`);
    return best;
  };
  const ja = junction(c.from), jb = junction(c.to);
  // Multi-source Dijkstra from all nodes near A to any node near B (lets it pick the right carriageway).
  const near = (p, r = 60) => [...coord].filter(([, q]) => dist(p, q) <= r).map(([n]) => n);
  const shortest = (srcs, dsts) => {
    const dset = new Set(dsts), D = new Map(), prev = new Map(), done = new Set();
    const pq = srcs.map((s) => { D.set(s, 0); return [0, s]; });
    while (pq.length) {
      pq.sort((x, y) => x[0] - y[0]);
      const [d, u] = pq.shift();
      if (done.has(u)) continue;
      done.add(u);
      if (dset.has(u)) { const path = [u]; while (prev.has(path[0])) path.unshift(prev.get(path[0])); return { d, path }; }
      for (const [v, w] of adj.get(u) ?? []) if (!done.has(v) && d + w < (D.get(v) ?? Infinity)) { D.set(v, d + w); prev.set(v, u); pq.push([d + w, v]); }
    }
    return null;
  };
  const cands = [shortest(near(ja.p), near(jb.p)), shortest(near(jb.p), near(ja.p))].filter(Boolean);
  if (!cands.length) throw new Error(`${c.id}: no path along ${c.road}`);
  const best = cands.sort((x, y) => x.d - y.d)[0];
  let coords = best.path.map((n) => coord.get(n));
  if (dist(coords[0], ja.p) > dist(coords[0], jb.p)) coords = coords.reverse(); // orient from -> to
  const line = turf.lineString(coords);
  const km = turf.length(line, { units: 'kilometers' });
  const straight = dist(ja.p, jb.p) / 1000;
  const center = turf.along(line, km / 2, { units: 'kilometers' }).geometry.coordinates;
  console.log(`  ${c.id} ${c.road} ${c.seg}: ${km.toFixed(2)} km along road (straight ${straight.toFixed(2)} km, ${coords.length} pts; junction offsets ${ja.d.toFixed(0)} m / ${jb.d.toFixed(0)} m)`);
  if (km < 0.8 || km > 8 || km > straight * 1.6 + 0.3) throw new Error(`${c.id}: implausible length`);
  features.push(turf.feature(line.geometry, { id: c.id, road: c.road, seg: c.seg, center: center.map((v) => Math.round(v * 1e6) / 1e6), length_km: Math.round(km * 100) / 100 }));
}
writeJson('data/cases.geojson', round6(turf.featureCollection(features)));
