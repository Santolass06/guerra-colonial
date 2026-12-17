# Natural Earth 1:10m extract for the Theatre of Operations maps

**Vendored:** 2026-12-17 · **Licence:** Public domain · **Upstream:** <https://www.naturalearthdata.com/> (terms: <https://www.naturalearthdata.com/about/terms-of-use/>)

`ne_extract.geojson` is a small clipped extract of five Natural Earth 1:10m layers, used only to draw credible base geography behind the game's original schematic theatre maps:

| Natural Earth layer (1:10m) | Used for |
|---|---|
| `ne_10m_admin_0_countries.geojson` | land polygons (cream fill) |
| `ne_10m_coastline.geojson` | coastline strokes and shoreline hatching |
| `ne_10m_admin_0_boundary_lines_land.geojson` | dash-dot land frontiers |
| `ne_10m_rivers_lake_centerlines.geojson` | major rivers (Congo, Zambezi, Ruvuma, Geba, Cuanza, etc.) |
| `ne_10m_lakes.geojson` | Lake Malawi/Niassa and Cahora Bassa reservoir |

Source files were fetched from `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/` on 2026-12-17. Each feature was clipped to the five map bounding boxes below, simplified with Douglas–Peucker (≈0.0016° land/coast, ≈0.0008° lines) and rounded to 4 decimal places (≈11 m). The resulting file is 62 clipped pieces, about 146 KB; it contains no other layers and no maps copied from copyrighted sources. The Conacri city inset is hand-authored in the same visual language and does not use Natural Earth geometry.

Map bounding boxes (lon/lat):

| Map id | lonMin | lonMax | latMin | latMax |
|---|---|---|---|---|
| `angola_norte` | 10.83 | 17.77 | -9.9 | -5.5 |
| `guine` | -17.05 | -13.06 | 10.5 | 13.0 |
| `guine_como` | -15.5 | -14.9266 | 11.02 | 11.38 |
| `cabo_delgado` | 36.24 | 41.36 | -13.7 | -10.5 |
| `tete_zambeze` | 30.54 | 36.06 | -17.4 | -14.0 |

## Regenerating

```sh
node scripts/build-theatre-maps.mjs            # offline: vendored extract → src/content/era1961/theatre/geo.generated.ts
node scripts/build-theatre-maps.mjs --fetch    # re-download upstream layers, rebuild vendor extract, then generate
```

The script has no runtime dependencies. It uses one local equirectangular projection per map (cos-lat corrected), fit into the 1000×640 viewBox, and emits path strings into `geo.generated.ts` (budget: ≤ 60 KB gzip added to the bundle; current generated file is ≈17 KB gzip). Authored points, routes, relief hachures, hand-drawn minor rivers, annotations and the Conacri inset live in `src/content/era1961/theatre/maps.ts`.

**Credit line:** *Base cartography: Natural Earth (public domain), naturalearthdata.com; simplified and projected for this game.*
