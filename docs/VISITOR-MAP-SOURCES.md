# Visitor globe map data

Prepared on 2026-12-01. The globe uses geographic data from Natural Earth, not artwork or code copied from another personal website.

## License

Natural Earth's [Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/) place its raster and vector map data in the **public domain** and permit modification and redistribution, including commercial use. Attribution is optional; a suitable credit is “Made with Natural Earth.” The terms were checked when preparing these files.

## Land dots

- Output: `src/data/landPoints.json` — **21,538** coordinate pairs in `[longitude, latitude]` order, in degrees.
- Source: Natural Earth **1:110m Land**, `ne_110m_land.geojson` from the [Natural Earth vector repository](https://github.com/nvkelso/natural-earth-vector).
- [Pinned source file](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/693f11422f4e08d2da4566b854dda53eb7c39fb3/geojson/ne_110m_land.geojson).
- Source commit: `693f11422f4e08d2da4566b854dda53eb7c39fb3`.
- Source SHA-256: `9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9`.
- Original geometry is retained only in the ignored local cache at `.cache/visitor-map/ne_110m_land.geojson`.

The sample grid has a 1-degree longitude and latitude interval. Longitude centers run from -179.5 to 179.5; latitude centers run from -89.5 to 89.5. The generator visits latitude rows from south to north and longitude columns from west to east.

Python's standard library was used throughout. The generator expands Polygon and MultiPolygon geometries into their 127 polygons, rejects candidates outside each polygon's bounding box, and applies a horizontal ray-crossing (odd/even) point-in-ring check. A point is retained if it is inside an exterior ring and outside all that polygon's interior rings. No imagery, image generation, image editing, GIS packages, or manually drawn continent outlines were used.

Checks confirmed valid coordinate ranges, unique points, the expected 20,000–25,000 point budget, several known mainland locations inside the source geometry, and Atlantic/Pacific ocean checks outside it. The grid includes Antarctica and is uniform in angular coordinates, not equal-area; dots become closer together toward the poles. The 1:110m coastline is generalized, so small islands can be absent.

## Runtime row compression

The globe imports `src/data/landRows.json` (**9,248 bytes**) rather than the full coordinate list. `src/data/landPoints.json` remains the readable source dataset and must not also be imported into the runtime bundle.

The compressed shape is `[[latitude, [startLongitude, runLength, startLongitude, runLength, ...]], ...]`. Each run contains consecutive points at 1-degree longitude intervals. Only populated latitude rows are stored, in the same south-to-north order as the source; runs retain west-to-east order within a row. A run `[12.5, 3]` expands to longitudes `12.5`, `13.5`, and `14.5` at its row's latitude.

This is lossless run-length encoding, with no coordinate rounding or resampling. There are **167 populated rows** and **929 runs**. The decoded list was compared point-for-point and in order with all **21,538** source coordinate pairs and matched exactly. The original Natural Earth data, sampling, license, and checks above apply unchanged.

## Country marker anchors

- Output: `src/data/countryCenters.json` — **175** country/territory entries keyed by uppercase two-letter codes.
- Entry shape: `{ "GB": { "name": "United Kingdom", "lat": 54.4, "lon": -2.12 } }`.
- Source: Natural Earth **1:110m Admin 0 Countries**, `ne_110m_admin_0_countries.geojson`.
- [Pinned source file](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/9380cca83db5f9aef52d5e762765100745f84b27/geojson/ne_110m_admin_0_countries.geojson).
- Source commit: `9380cca83db5f9aef52d5e762765100745f84b27`.
- Source SHA-256: `6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f`.
- Original geometry is retained only at `.cache/visitor-map/ne_110m_admin_0_countries.geojson`.

For each feature, the generator takes `ISO_A2` when it matches two uppercase letters and otherwise tries `ISO_A2_EH`. Features lacking either usable code are omitted. Names come from `NAME_EN`, then `NAME_LONG`, then `ADMIN`; no country names or codes were invented. Marker positions use `LABEL_Y` as latitude and `LABEL_X` as longitude, rounded to two decimals. These are cartographic label anchors, not mathematical centroids or visitor locations. Entries are sorted by code for a stable output.

Of the source's 177 features, two had no usable two-letter code in either field and were omitted: Northern Cyprus and Somaliland. This coarse dataset also omits some small countries, including Singapore. The application must tolerate missing country keys and must not invent a marker position or misassign such visitors to another country.

## Separation from visitor activity

Both JSON files are static geographic reference data. Land dots are **not visits**, and country anchors do not imply activity. Any visit counts and highlighted country markers must come from the visitor service's actual aggregate response. No city coordinates, IP addresses, visitor records, or synthetic visitor events are included in these files.

The canvas thins longitude samples near the poles and reduces dot radius toward the horizon, so projected dots remain separate. This changes only rendering density, not geography or visitor counts.
