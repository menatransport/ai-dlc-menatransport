# BKK Roadwork X-Ray — map data build

Built **2026-11-29** from Protomaps planet build **20261128** (basemap schema **4.15.2**) and OpenStreetMap via Overpass.

## Commands

```sh
pnpm install
pnpm build            # = boundaries -> tiles -> cases -> verify
node scripts/01-boundaries.mjs   # boundary, mask, districts, labels (Overpass)
node scripts/02-tiles.mjs [--date YYYYMMDD] [--maxzoom 15]   # PMTiles extract (HTTP range reads)
node scripts/03-cases.mjs        # 6 case segments (Overpass)
node scripts/04-verify.mjs       # checks every output
```

Overpass responses and downloaded tiles are cached in `cache/` (safe to delete; add `--refresh` to re-query Overpass).
`02-tiles` needs `out/data/bkk-boundary.geojson`, so run `01` first.

## Outputs (`out/`)

| File | Size | Content |
|---|---|---|
| `tiles/bangkok.pmtiles` | 30.2 MB | PMTiles v3, MVT (gzip tiles), z0–15, 1926 tiles (1810 unique), Bangkok polygon buffered 300 m |
| `tiles/schema-sample.json` | 12 KB | decoded z14 tile 12770/7561 (Sukhumvit / On Nut): layers + property values |
| `data/bkk-boundary.geojson` | 20 KB | OSM relation 92277, simplified ~10 m; `name_th`, `name_en` |
| `data/bkk-mask.geojson` | 20 KB | box 99.5,13.0 → 101.8,14.5 with Bangkok as a hole |
| `data/bkk-districts.geojson` | 81 KB | 50 เขต (admin_level 6), simplified ~15 m; `id` (`osm-r<relation>`), `name_th` (no "เขต"), `name_en` (no "District") |
| `data/bkk-district-labels.geojson` | 9 KB | label points (center of mass, or point-on-surface if outside); same props |
| `data/cases.geojson` | 13 KB | 6 LineStrings; `id`, `road`, `seg`, `center` [lng,lat] (midpoint along line), `length_km` |

Note: the OSM province relation includes Bangkok's strip of sea south of Bang Khun Thian, so the boundary bbox
reaches 13.219°N (land districts end at 13.491°N) and the boundary area is 1650 km² (districts total 1573 km²).

## Cases

Each line is the shortest oneway-respecting path on the main road's ways (`highway` trunk/primary/secondary, no `*_link`)
between the two junction nodes where the side street meets it — one carriageway, real OSM geometry.

| id | road | segment | junction streets (OSM name) | km |
|---|---|---|---|---|
| A | ถนนสุขุมวิท | ซ.71 – ซ.101 | ถนนสุขุมวิท 71 → ซอยสุขุมวิท 101 | 2.97 |
| B | ถนนลาดพร้าว | ซ.64 – ซ.101 (วังทองหลาง) | ซอยลาดพร้าว 64 → ถนนลาดพร้าว 101 | 3.66 |
| C | ถนนพหลโยธิน | ห้าแยกลาดพร้าว – สะพานควาย | ถนนลาดพร้าว → ถนนประดิพัทธ์ | 3.03 |
| D | ถนนพระรามที่ 4 | สามย่าน – คลองเตย | ถนนพญาไท → ถนนรัชดาภิเษก | 3.46 |
| E | ถนนรามคำแหง | ซ.24 – ซ.65 | ซอยรามคำแหง 24 → ซอยรามคำแหง 65 | 1.31 |
| F | ถนนเพชรเกษม | ซ.48 – ซ.69 | ซอยเพชรเกษม 48 → ซอยเพชรเกษม 69 | 7.58 |

F is longer than the other cases because ซ.48 (Phasi Charoen) and ซ.69 (Bang Khae) really are 7.6 km apart.

## Tile schema (Protomaps basemap v4.15.2)

Source layers: `boundaries`, `buildings`, `earth`, `landcover`, `landuse`, `places`, `pois`, `roads`, `water`
(`landcover` exists in metadata but has no features in Bangkok z14 tiles).

`roads` properties: `kind`, `kind_detail`, `name`, `name:en` (plus `name:ja`, `name:zh-Hans`, … where tagged),
`name2`, `script`, `ref`, `network`, `network_1..3`, `shield_text`, `shield_text_1..3`, `oneway` ("yes"/"no"),
`is_bridge`, `is_tunnel`, `is_link` (booleans, present only when true), `min_zoom`, `sort_rank`, `service`, `route`.

- There is **no `name:th`** and no `pgf:name`: `name` is the local (Thai) name, `script` = "Thai"; English is `name:en`.
- `kind` → `kind_detail` seen in Bangkok:
  - `highway`: motorway, motorway_link
  - `major_road`: trunk, trunk_link, primary, primary_link, secondary, secondary_link, tertiary, tertiary_link
  - `minor_road`: residential, unclassified, service, raceway
  - `path`: footway, path, sidewalk, crossing, cycleway, steps, pedestrian, track, pier, alley, corridor
  - `rail`: rail, subway, monorail, yard; also `ferry`, `aeroway` (runway/taxiway), `other` (busway, rest_area, …)
- Example (Sukhumvit): `{kind:"major_road", kind_detail:"primary", name:"ถนนสุขุมวิท", "name:en":"Sukhumvit Road", network:"TH:national", shield_text:"3", oneway:"yes", is_bridge:true, min_zoom:8}`.
  Some ways carry `ref` as text (e.g. "สุขุมวิท") rather than the route number; use `shield_text` for numbers.

## Attribution (required)

Display on the map: **© OpenStreetMap contributors** (ODbL, https://www.openstreetmap.org/copyright) and **Protomaps**
(https://protomaps.com). The PMTiles metadata `attribution` field carries the same HTML.

## Sources

- Tiles: https://build.protomaps.com/20261128.pmtiles (range reads; original tile bytes copied, not re-encoded).
- Boundaries and roads: Overpass API https://overpass-api.de/api/interpreter (fallback https://overpass.kumi.systems/api/interpreter).
- The PMTiles writer is `scripts/lib/pmtiles-writer.mjs` (header, gzip varint directories with run-length + dedup,
  leaf split when the root exceeds 16 KiB); output is validated by reading it back with the `pmtiles` npm library.
