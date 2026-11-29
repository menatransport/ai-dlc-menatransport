// Extract Bangkok (buffered ~300 m) z0-15 from a Protomaps daily planet build via HTTP range reads,
// write out/tiles/bangkok.pmtiles, validate it, and dump the z14 Sukhumvit tile schema.
// Usage: node scripts/02-tiles.mjs [--date YYYYMMDD] [--maxzoom 15]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import * as turf from '@turf/turf';
import { PMTiles, FetchSource, zxyToTileId, findTile } from 'pmtiles';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader as Pbf } from 'pbf';
import { OUT, CACHE } from './lib/osm.mjs';
import { writePmtiles, NodeFileSource } from './lib/pmtiles-writer.mjs';

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const MAXZ = Number(arg('--maxzoom') ?? 15);
const CONCURRENCY = 8;

async function findBuild() {
  if (arg('--date')) return arg('--date');
  for (let d = 1; d < 15; d++) { // start at yesterday: the current day's build may still be uploading
    const s = new Date(Date.now() - d * 86400e3).toISOString().slice(0, 10).replace(/-/g, '');
    const r = await fetch(`https://build.protomaps.com/${s}.pmtiles`, { method: 'HEAD' });
    if (r.ok) return s;
  }
  throw new Error('no recent Protomaps build found');
}

// --- tile math (XYZ / Web Mercator) ---
const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
const lat2y = (lat, z) => { const r = (lat * Math.PI) / 180; return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z); };
const x2lon = (x, z) => (x / 2 ** z) * 360 - 180;
const y2lat = (y, z) => { const n = Math.PI - (2 * Math.PI * y) / 2 ** z; return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); };

const boundary = JSON.parse(fs.readFileSync(path.join(OUT, 'data/bkk-boundary.geojson'), 'utf8')).features[0];
const area = turf.buffer(boundary, 0.3, { units: 'kilometers' });
const [W, S, E, N] = turf.bbox(area);

const wanted = [];
for (let z = 0; z <= MAXZ; z++) {
  for (let x = lon2x(W, z); x <= lon2x(E, z); x++) {
    for (let y = lat2y(N, z); y <= lat2y(S, z); y++) {
      const tile = turf.bboxPolygon([x2lon(x, z), y2lat(y + 1, z), x2lon(x + 1, z), y2lat(y, z)]);
      if (z < 8 || turf.booleanIntersects(tile, area)) wanted.push({ z, x, y, tileId: zxyToTileId(z, x, y) });
    }
  }
}
wanted.sort((a, b) => a.tileId - b.tileId);
console.log(`02-tiles: ${wanted.length} candidate tiles z0-${MAXZ}`);

const date = await findBuild();
const url = `https://build.protomaps.com/${date}.pmtiles`;
console.log(`  source ${url}`);
const src = new PMTiles(new FetchSource(url));
const header = await src.getHeader();
const metadata = await src.getMetadata();
console.log(`  source header: tileType=${header.tileType} tileComp=${header.tileCompression} z${header.minZoom}-${header.maxZoom}; schema version ${metadata.version}`);

// Raw (still-compressed) tile bytes: resolve directories ourselves so tiles keep their original compression
// (PMTiles.getZxy would decompress them).
async function rawTile(tileId) {
  let off = header.rootDirectoryOffset, len = header.rootDirectoryLength;
  for (let depth = 0; depth <= 3; depth++) {
    const dir = await src.cache.getDirectory(src.source, off, len, header);
    const e = findTile(dir, tileId);
    if (!e) return null;
    if (e.runLength > 0) return Buffer.from((await src.source.getBytes(header.tileDataOffset + e.offset, e.length, undefined, header.etag)).data);
    off = header.leafDirectoryOffset + e.offset; len = e.length;
  }
  throw new Error('directory too deep');
}
async function withRetry(fn, tries = 5) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= tries - 1) throw e;
      console.warn(`  retry ${i + 1}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
}

// Tile cache so reruns don't re-download (keyed by build date).
const tcache = path.join(CACHE, `tiles-${date}`);
fs.mkdirSync(tcache, { recursive: true });
const results = new Array(wanted.length);
let done = 0, missing = 0, next = 0;
async function worker() {
  while (next < wanted.length) {
    const i = next++;
    const t = wanted[i];
    const cf = path.join(tcache, `${t.tileId}.bin`);
    let data;
    if (fs.existsSync(cf)) data = fs.readFileSync(cf);
    else {
      data = await withRetry(() => rawTile(t.tileId));
      fs.writeFileSync(cf, data ?? Buffer.alloc(0));
    }
    if (data && data.length) results[i] = { tileId: t.tileId, data }; else missing++;
    if (++done % 250 === 0) console.log(`  ${done}/${wanted.length}`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
const tiles = results.filter(Boolean);
console.log(`  fetched ${tiles.length} tiles (${missing} absent in source)`);

const [bw, bs, be, bn] = turf.bbox(boundary);
const outMeta = {
  ...metadata,
  name: 'Bangkok (Protomaps basemap extract)',
  description: `Bangkok extract of Protomaps build ${date}, z0-${MAXZ}`,
  attribution: '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  'bkk:source': url,
  'bkk:built': new Date().toISOString(),
};
const file = path.join(OUT, 'tiles/bangkok.pmtiles');
fs.mkdirSync(path.dirname(file), { recursive: true });
const stats = writePmtiles(file, tiles, {
  metadata: outMeta, tileType: header.tileType, tileCompression: header.tileCompression,
  minZoom: 0, maxZoom: MAXZ, bounds: [bw, bs, be, bn], center: [100.5231, 13.7367, 11],
});
console.log(`  wrote ${file}: ${(fs.statSync(file).size / 1048576).toFixed(2)} MB`, stats);

// --- validate by reading back with the pmtiles lib ---
const out = new PMTiles(new NodeFileSource(file));
const oh = await out.getHeader();
const om = await out.getMetadata();
console.log('  readback header:', { spec: oh.specVersion, minZoom: oh.minZoom, maxZoom: oh.maxZoom, bounds: [oh.minLon, oh.minLat, oh.maxLon, oh.maxLat], center: [oh.centerLon, oh.centerLat, oh.centerZoom], tiles: oh.numAddressedTiles, clustered: oh.clustered });
if (oh.minLon < 100.2 || oh.maxLon > 101.0 || oh.minLat < 13.1 || oh.maxLat > 14.0) throw new Error('bounds not around Bangkok');
console.log(`  readback metadata: version=${om.version} vector_layers=${om.vector_layers?.map((l) => l.id).join(',')}`);
const byId = new Map(tiles.map((t) => [t.tileId, t]));
const sample = wanted.filter((w, i) => byId.has(w.tileId) && (i % Math.ceil(wanted.length / 40) === 0 || w.z === MAXZ));
let checked = 0;
for (const t of sample.slice(0, 200)) {
  const r = await out.getZxy(t.z, t.x, t.y);
  if (!r) throw new Error(`readback missing ${t.z}/${t.x}/${t.y}`);
  const orig = byId.get(t.tileId).data;
  const expect = header.tileCompression === 2 ? zlib.gunzipSync(orig) : orig;
  if (!Buffer.from(r.data).equals(expect)) throw new Error(`readback mismatch ${t.z}/${t.x}/${t.y}`);
  checked++;
}
console.log(`  readback OK: ${checked} tiles byte-identical after decompression`);

if (MAXZ >= 14) {
  const sk = { z: 14, x: lon2x(100.5980, 14), y: lat2y(13.7160, 14) }; // Sukhumvit near On Nut
  const skTile = await out.getZxy(sk.z, sk.x, sk.y);
  if (!skTile) throw new Error('no Sukhumvit tile');
  const vt = new VectorTile(new Pbf(new Uint8Array(skTile.data)));
  const schema = { build: date, version: metadata.version, tile: `14/${sk.x}/${sk.y}`, layers: {} };
  for (const [name, layer] of Object.entries(vt.layers)) {
    const props = {};
    for (let i = 0; i < layer.length; i++) {
      for (const [k, v] of Object.entries(layer.feature(i).properties)) {
        props[k] ??= new Set();
        if (props[k].size < 30) props[k].add(v);
      }
    }
    schema.layers[name] = { features: layer.length, props: Object.fromEntries(Object.entries(props).map(([k, s]) => [k, [...s]])) };
  }
  const roadSamples = [];
  const roads = vt.layers.roads;
  for (let i = 0; roads && i < roads.length; i++) { const p = roads.feature(i).properties; if (/สุขุมวิท|Sukhumvit/.test(JSON.stringify(p))) roadSamples.push(p); }
  schema.sukhumvitSamples = roadSamples.slice(0, 5);
  fs.writeFileSync(path.join(OUT, 'tiles/schema-sample.json'), JSON.stringify(schema, null, 2));
  console.log(`  z14 ${sk.x}/${sk.y} layers: ${Object.keys(vt.layers).join(', ')}`);
  console.log('  wrote out/tiles/schema-sample.json');
}
