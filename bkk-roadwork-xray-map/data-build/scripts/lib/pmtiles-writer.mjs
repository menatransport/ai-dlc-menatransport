// Minimal, spec-compliant PMTiles v3 writer (https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md).
// Input: entries sorted by tileId with raw (already tile-compressed) bytes. Dedups identical tile contents,
// run-length encodes consecutive identical tiles, gzip-compresses directories + metadata, splits into
// leaf directories when the root would not fit in the first 16 KiB.
import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

const HEADER_LEN = 127;
const ROOT_MAX = 16384 - HEADER_LEN;

function writeVarint(arr, n) {
  // n is a non-negative integer < 2^53
  while (n >= 0x80) { arr.push((n % 0x80) | 0x80); n = Math.floor(n / 0x80); }
  arr.push(n);
}

export function serializeDirectory(entries) {
  const b = [];
  writeVarint(b, entries.length);
  let last = 0;
  for (const e of entries) { writeVarint(b, e.tileId - last); last = e.tileId; }
  for (const e of entries) writeVarint(b, e.runLength);
  for (const e of entries) writeVarint(b, e.length);
  entries.forEach((e, i) => {
    if (i > 0 && e.offset === entries[i - 1].offset + entries[i - 1].length) writeVarint(b, 0);
    else writeVarint(b, e.offset + 1);
  });
  return zlib.gzipSync(Buffer.from(b), { level: 9 });
}

function buildDirectories(entries) {
  const root = serializeDirectory(entries);
  if (root.length <= ROOT_MAX) return { root, leaves: Buffer.alloc(0) };
  for (let leafSize = 4096; ; leafSize *= 2) {
    const rootEntries = [];
    const leafBufs = [];
    let off = 0;
    for (let i = 0; i < entries.length; i += leafSize) {
      const chunk = entries.slice(i, i + leafSize);
      const ser = serializeDirectory(chunk);
      rootEntries.push({ tileId: chunk[0].tileId, offset: off, length: ser.length, runLength: 0 });
      leafBufs.push(ser);
      off += ser.length;
    }
    const r = serializeDirectory(rootEntries);
    if (r.length <= ROOT_MAX) return { root: r, leaves: Buffer.concat(leafBufs) };
  }
}

function u64(buf, pos, n) { buf.writeUInt32LE(n % 2 ** 32, pos); buf.writeUInt32LE(Math.floor(n / 2 ** 32), pos + 4); }

/**
 * @param {string} file
 * @param {{tileId:number,data:Buffer}[]} tiles sorted by tileId ascending
 * @param {object} opts {metadata, tileType, tileCompression, minZoom, maxZoom, bounds:[w,s,e,n], center:[lon,lat,z]}
 */
export function writePmtiles(file, tiles, opts) {
  const entries = [];
  const dataBufs = [];
  const seen = new Map(); // sha1 -> {offset,length}
  let dataLen = 0;
  for (const t of tiles) {
    const h = crypto.createHash('sha1').update(t.data).digest('hex');
    let loc = seen.get(h);
    if (!loc) { loc = { offset: dataLen, length: t.data.length }; seen.set(h, loc); dataBufs.push(t.data); dataLen += t.data.length; }
    const prev = entries[entries.length - 1];
    if (prev && prev.offset === loc.offset && prev.tileId + prev.runLength === t.tileId) prev.runLength++;
    else entries.push({ tileId: t.tileId, offset: loc.offset, length: loc.length, runLength: 1 });
  }
  const { root, leaves } = buildDirectories(entries);
  const meta = zlib.gzipSync(Buffer.from(JSON.stringify(opts.metadata), 'utf8'));

  const rootOff = HEADER_LEN;
  const metaOff = rootOff + root.length;
  const leafOff = metaOff + meta.length;
  const dataOff = leafOff + leaves.length;

  const h = Buffer.alloc(HEADER_LEN);
  h.write('PMTiles', 0, 'ascii');
  h.writeUInt8(3, 7);
  u64(h, 8, rootOff); u64(h, 16, root.length);
  u64(h, 24, metaOff); u64(h, 32, meta.length);
  u64(h, 40, leafOff); u64(h, 48, leaves.length);
  u64(h, 56, dataOff); u64(h, 64, dataLen);
  u64(h, 72, tiles.length); // addressed tiles
  u64(h, 80, entries.length); // tile entries
  u64(h, 88, seen.size); // tile contents
  h.writeUInt8(1, 96); // clustered: data written in tileId order
  h.writeUInt8(2, 97); // internal compression gzip
  h.writeUInt8(opts.tileCompression, 98);
  h.writeUInt8(opts.tileType, 99);
  h.writeUInt8(opts.minZoom, 100);
  h.writeUInt8(opts.maxZoom, 101);
  const e7 = (v) => Math.round(v * 1e7);
  h.writeInt32LE(e7(opts.bounds[0]), 102); h.writeInt32LE(e7(opts.bounds[1]), 106);
  h.writeInt32LE(e7(opts.bounds[2]), 110); h.writeInt32LE(e7(opts.bounds[3]), 114);
  h.writeUInt8(opts.center[2], 118);
  h.writeInt32LE(e7(opts.center[0]), 119); h.writeInt32LE(e7(opts.center[1]), 123);

  const fd = fs.openSync(file, 'w');
  for (const b of [h, root, meta, leaves, ...dataBufs]) fs.writeSync(fd, b);
  fs.closeSync(fd);
  return { entries: entries.length, contents: seen.size, addressed: tiles.length, rootLen: root.length, leafLen: leaves.length };
}

/** PMTiles Source reading a local file (for validation with the pmtiles npm lib). */
export class NodeFileSource {
  constructor(file) { this.file = file; this.fd = fs.openSync(file, 'r'); }
  getKey() { return this.file; }
  async getBytes(offset, length) {
    const buf = Buffer.alloc(length);
    const n = fs.readSync(this.fd, buf, 0, length, offset);
    return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + n) };
  }
}
