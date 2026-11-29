// Shared helpers: polite Overpass client with on-disk cache + OSM multipolygon ring assembly.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', '..');
export const OUT = path.join(ROOT, 'out');
export const CACHE = path.join(ROOT, 'cache');
const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

export async function overpass(query, { refresh = process.argv.includes('--refresh') } = {}) {
  fs.mkdirSync(CACHE, { recursive: true });
  const key = crypto.createHash('sha1').update(query).digest('hex').slice(0, 16);
  const file = path.join(CACHE, `overpass-${key}.json`);
  if (!refresh && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length];
    try {
      console.log(`  overpass -> ${url}`);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'bkk-roadwork-xray-data-build/1.0' },
        body: 'data=' + encodeURIComponent(query),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const json = await res.json();
      if (json.remark && /error|timed out/i.test(json.remark)) throw new Error(json.remark);
      fs.writeFileSync(file, JSON.stringify(json));
      return json;
    } catch (e) {
      lastErr = e;
      console.warn(`  overpass failed: ${e.message}; retrying`);
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const k = (c) => `${c[0].toFixed(7)},${c[1].toFixed(7)}`;

/** Stitch way geometries (arrays of [lng,lat]) into closed rings. */
export function stitchRings(lines) {
  const pool = lines.filter((l) => l.length >= 2).map((l) => l.slice());
  const rings = [];
  while (pool.length) {
    let ring = pool.shift();
    let guard = 0;
    while (k(ring[0]) !== k(ring[ring.length - 1]) && guard++ < 100000) {
      const end = k(ring[ring.length - 1]);
      const i = pool.findIndex((l) => k(l[0]) === end || k(l[l.length - 1]) === end);
      if (i < 0) break;
      let next = pool.splice(i, 1)[0];
      if (k(next[0]) !== end) next = next.reverse();
      ring = ring.concat(next.slice(1));
    }
    if (k(ring[0]) === k(ring[ring.length - 1]) && ring.length >= 4) rings.push(ring);
    else console.warn(`  warning: unclosed ring dropped (${ring.length} pts)`);
  }
  return rings;
}

function ringArea(r) { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; }
function pointInRing(p, r) {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Overpass relation (out geom) -> GeoJSON (Multi)Polygon geometry, RFC 7946 winding. */
export function relationToGeometry(rel) {
  const geom = (m) => m.geometry.map((g) => [g.lon, g.lat]);
  const ways = rel.members.filter((m) => m.type === 'way' && m.geometry);
  const outers = stitchRings(ways.filter((m) => m.role !== 'inner').map(geom));
  const inners = stitchRings(ways.filter((m) => m.role === 'inner').map(geom));
  const polys = outers.map((o) => [ringArea(o) < 0 ? o.reverse() : o]); // outer CCW
  for (const inn of inners) {
    const host = polys.find((p) => pointInRing(inn[0], p[0]));
    if (host) host.push(ringArea(inn) > 0 ? inn.reverse() : inn); // inner CW
  }
  if (!polys.length) throw new Error(`relation ${rel.id}: no closed outer ring`);
  return polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys };
}

export function round6(geojson) {
  return JSON.parse(JSON.stringify(geojson, (key, v) => (typeof v === 'number' && key !== 'id' ? Math.round(v * 1e6) / 1e6 : v)));
}

export function writeJson(rel, obj) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(obj));
  console.log(`  wrote ${rel} (${(fs.statSync(file).size / 1024).toFixed(1)} KB)`);
  return file;
}
