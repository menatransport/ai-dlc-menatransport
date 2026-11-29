// Verify all outputs: GeoJSON parses, 50 districts, case lengths, tile header bounds + readback.
import fs from 'node:fs';
import path from 'node:path';
import * as turf from '@turf/turf';
import { PMTiles } from 'pmtiles';
import { OUT } from './lib/osm.mjs';
import { NodeFileSource } from './lib/pmtiles-writer.mjs';

let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${msg}`); if (!ok) fail++; };
const load = (f) => JSON.parse(fs.readFileSync(path.join(OUT, 'data', f), 'utf8'));
const size = (f) => `${(fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1)} KB`;

const boundary = load('bkk-boundary.geojson');
check(boundary.features.length === 1 && boundary.features[0].properties.name_th === 'กรุงเทพมหานคร', `bkk-boundary.geojson ${size('data/bkk-boundary.geojson')}, area ${(turf.area(boundary) / 1e6).toFixed(0)} km²`);
const mask = load('bkk-mask.geojson');
check(mask.features[0].geometry.coordinates.length >= 2, `bkk-mask.geojson ${size('data/bkk-mask.geojson')}, rings ${mask.features[0].geometry.coordinates.length}`);
const districts = load('bkk-districts.geojson');
check(districts.features.length === 50 && districts.features.every((f) => f.properties.id && f.properties.name_th && f.properties.name_en && !f.properties.name_th.startsWith('เขต')), `bkk-districts.geojson ${size('data/bkk-districts.geojson')}, ${districts.features.length} districts`);
const labels = load('bkk-district-labels.geojson');
check(labels.features.length === 50 && labels.features.every((p) => turf.booleanPointInPolygon(p, districts.features.find((d) => d.properties.id === p.properties.id))), `bkk-district-labels.geojson ${size('data/bkk-district-labels.geojson')}, all labels inside their district`);
const cases = load('cases.geojson');
check(cases.features.length === 6, `cases.geojson ${size('data/cases.geojson')}`);
for (const f of cases.features) {
  const km = turf.length(f, { units: 'kilometers' });
  const inside = turf.booleanPointInPolygon(f.properties.center, boundary.features[0]);
  check(km > 0.8 && km < 8 && inside, `  case ${f.properties.id} ${f.properties.road} ${f.properties.seg}: ${km.toFixed(2)} km, center ${f.properties.center}`);
}

const file = path.join(OUT, 'tiles/bangkok.pmtiles');
const p = new PMTiles(new NodeFileSource(file));
const h = await p.getHeader();
const m = await p.getMetadata();
const inBkk = h.minLon > 100.2 && h.maxLon < 101.0 && h.minLat > 13.1 && h.maxLat < 14.0;
check(h.specVersion === 3 && inBkk, `bangkok.pmtiles ${(fs.statSync(file).size / 1048576).toFixed(1)} MB, ${h.numAddressedTiles} tiles z${h.minZoom}-${h.maxZoom}, bounds ${[h.minLon, h.minLat, h.maxLon, h.maxLat]}, schema ${m.version}`);
const z15 = await p.getZxy(15, 25534, 15120); // Siam area
check(!!z15 && z15.data.byteLength > 0, `  getZxy(15/25534/15120) ${z15?.data.byteLength} bytes`);
console.log(fail ? `\n${fail} check(s) failed` : '\nall checks passed');
process.exit(fail ? 1 : 0);
