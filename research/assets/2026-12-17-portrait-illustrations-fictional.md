# Illustrated portraits — fictional characters and collective voices — 2026-12-17

Art & Interface task (CEO priority): replace the monogram placeholders for the **fictional** characters (plus the two collective/institutional speakers) with original, hand-authored SVG bust portraits. Files were written to `public/portraits/illus_<id>.svg`; no source code, `portraits.ts`, CSS, tests, docs, commits or other agents' files were touched. Existing photographs in `public/portraits/` were not modified.

**These are original illustrations, not photographs.** They carry no photographer credit, no photo licence and no source-image reuse. Identities, ages, roles and props were taken from `src/content/era1961/portraits.ts`, `codex.ts`, `scenes.ts` and `src/content/era1974/scenes.ts`; every line and shape is drawn in code in the house style ("gravura editorial / recorte de papel": aged cream paper, duotone palette anchored on each entry's `tone`, gilded arch, sunburst medallion, engraved hatching, flat-vector bust).

## Files

| id | Person / body | Role in game | File | Bytes | Visual notes (illustrated interpretation) |
|---|---|---|---|---|---|
| `mendes` | Capitão Álvaro Mendes (31) | Oficial do Exército em Angola, natural da Guarda | `public/portraits/illus_mendes.svg` | 26 026 | Young, clean-shaven, steady gaze; olive peaked cap with ochre badge, olive service tunic with three-star epaulettes, collar tabs, breast pockets and brass buttons. |
| `mbala` | Dr. Joaquim Mbala (38) | Professor primário em Malanje | `public/portraits/illus_mbala.svg` | 24 675 | Warm brown skin, short cropped hair, round ochre wire spectacles, kind resolute expression; cream shirt, olive-umber jacket and striped tie, two stacked school books in the lower-left foreground. |
| `padre` | Padre Manuel Torres | Missionário católico no Norte de Angola | `public/portraits/illus_padre.svg` | 23 366 | ~45–50; dark greying combed hair, round spectacles, gentle lined face; dark slate cassock with shoulder cape, white clerical collar and tab, wooden cross on a cord. |
| `anacleto` | Anacleto Bento (48) | Lavrador português no Uíge, ex-sargento | `public/portraits/illus_anacleto.svg` | 28 873 | Sun-weathered squarish face, grey-flecked walrus moustache, wide-brimmed umber felt hat with ochre band; open-collar work shirt under a heavy umber jacket. |
| `aida` | D. Aida Ramalho | Mãe de um universitário de Coimbra convocado em 1961 | `public/portraits/illus_aida.svg` | 24 461 | ~48; softly waved dark updo with low chignon, pearl earrings, gentle worried brows; mauve-plum dress with draped collar, single pearl necklace and a cameo brooch at the neckline. |
| `lobo` | Dr. Armando Lobo (44) | Inspector da PIDE | `public/portraits/illus_lobo.svg` | 24 295 | Gaunt, cold, watchful eyes, slicked dark hair with side part, pencil moustache; slate suit with wide peaked lapels, dark striped tie with ochre tie clip, white pocket square, small lapel pin. |
| `amelia` | D. Amélia Mucavele (34) | Professora primária em Chai, Cabo Delgado | `public/portraits/illus_amelia.svg` | 26 310 | Rich brown skin, patterned capulana headscarf (ochre rings, dots, zigzags) with twisted knot, warm smile, full lips; cream embroidered blouse, umber cardigan and alternating ochre/umber bead necklace. |
| `emilia` | D. Emília Pais (61) | Governanta da residência de São Bento, natural do Ribatejo | `public/portraits/illus_emilia.svg` | 32 889 | Older, soft-lined kind face, grey hair tufts under a dotted dark kerchief, hooded eyes; dark wool shawl with ochre fringe trim over a white buttoned blouse, diamond brooch. |
| `guedes` | Dr. Antero Guedes (70) | Médico do Fundão, antigo colega de Coimbra | `public/portraits/illus_guedes.svg` | 28 647 | Bald dome with white side hair, bushy white brows and walrus moustache, round spectacles, forehead and crow's-feet lines; slate three-piece suit, striped tie, waistcoat with gold watch chain and fob. |
| `rebelo` | Sr. Joaquim Rebelo (58) | Motorista do Presidente do Conselho há quase 30 anos | `public/portraits/illus_rebelo.svg` | 39 359 | Ruddy weathered face, grey-flecked moustache, calm discreet look; chauffeur's peaked cap with braid strap and ochre cockade, olive-grey high-collar livery with braided shoulder cords, brass buttons, two piped breast pockets. |
| `aide` | Dr. Nuno de Vasconcelos | Jovem jurista de Coimbra, chefe de gabinete | `public/portraits/illus_aide.svg` | 23 943 | Late 20s/early 30s, clean-shaven, neat side-parted brown hair, attentive open expression; deep green suit, white shirt, green tie with ochre and cream diagonal stripes, sealed dossier folder with wax seal in the lower-right foreground. |
| `secretary` | D. Helena de Sousa | Secretária particular do gabinete há mais de dez anos | `public/portraits/illus_secretary.svg` | 28 507 | ~45; sleek waved 1960s coiffure with side rolls, pearl earrings, composed smile; oxblood dress with stitched neckline, double-strand pearl necklace and diamond brooch, shorthand notepad and fountain pen in the lower-right foreground. |
| `retornados` | Comissão Nacional dos Retornados | Porta-voz dos que chegam das províncias (1975) | `public/portraits/illus_retornados.svg` | 53 702 | Family group: moustachioed father in dark overcoat, mother with ochre scarf and shoulder-length wavy hair, small boy in hooded duffel coat with toggles; steamship emblem on the medallion above them; hatbox, strapped trunk with label, suitcase with handle and hanging luggage tag in the foreground. |
| `colonos` | Associações de colonos | Associação Comercial de Angola · parecer ao Ministério (1961) | `public/portraits/illus_colonos.svg` | 58 154 | Settler family in front of a plantation vignette (sun, hills, veranda house, coffee trees): father in wide-brimmed felt hat and open-collar jacket, mother in ribboned straw sun hat, pearls and terracotta dress, boy with neckerchief and waistcoat; coffee branch with red berries (left) and tied sheaf of wheat (right). |

Total: 14 files, 443 207 bytes. Largest: `illus_colonos.svg` (58 154 B, under the 60 KB limit); smallest: `illus_padre.svg` (23 366 B).

## Technical validation (2026-12-17)

All 14 files checked with `xmllint --noout` and a Python `xml.etree` parser plus a string scan:

- Well-formed standalone XML; root `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">` (6:7 vertical).
- Between 23 KB and 58 KB each (limit 60 KB).
- No `<text>`, `<image>`, `<use>`, `<style>`, `<script>`, fonts, `font-family`, `href` or external references; only the SVG namespace URI appears. Patterns, one paper-grain `feTurbulence` filter, gradients and clip paths are inline. No `<text>` element: the images carry no baked-in lettering.
- Each file uses its portrait entry's `tone` as the anchor colour for ink, paper wash, medallion, partition and clothing, with ochre (`#c79a4b`-family) and cream accents.

## Rendering and review

- Rendered with `rsvg-convert` at 600 × 700 and reviewed individually, then re-rendered in headless Chromium through the contact sheet `/tmp/opencode/illustrations-contact.png` (built from `/tmp/opencode/illus/contact.html`; sources `lib.py`, `c_<id>.py`, `build.py`, `shot.mjs` live outside the repo in `/tmp/opencode/illus/` and are not committed; the SVG files are the deliverable).
- The sheet shows all 14 at 300 px wide plus a strip at 104 px (the in-scene speech-row size) to check readability of silhouettes: caps, hats, kerchief, capulana, glasses, pearls, books, dossier, notepad, ship and luggage all remain legible at small size.
- Shared composition: aged paper with double rule, corner and top ornaments; gilded arch with engraved ticks and plinth; sunburst medallion; head around the upper middle, shoulders filling the lower third.

## Known limits / weaker points

- Stylised flat-vector editorial portraits, not forensic likenesses; fictional faces were composed from period-plausible types and never from real persons.
- The two collective pieces (`retornados`, `colonos`) are dense at 72 px; they read as "family group" and "family + luggage / harvest" rather than as individual faces. Both are also the heaviest files (54–58 KB) because of the extra figures and props.
- `aida` and `secretary` share the same mid-century waved-hair vocabulary; they are separated by hair silhouette (low chignon vs. side rolls), palette (plum vs. oxblood), jewellery and the notepad/pen prop.
- `mendes` and `rebelo` both wear peaked caps; `mendes` has a young clean-shaven face, olive tunic and epaulettes, `rebelo` an older ruddy face, grey-flecked moustache and braided chauffeur livery.
- `emilia`'s kerchief reads slightly bonnet-like on the grey hair tuft; kept because it gives a distinct 61-year-old Ribatejo housekeeper silhouette next to `amelia`'s tall patterned capulana.
- Handedness/lighting is consistent (light from upper left, hatch shadow on the right), so every portrait shares the same engraved shading logic; the generator sources are disposable and not part of the repo.

## Errata (2026-12-23)

- Naming corrected to match the product rename in commit `9a0ed41` (external playtest feedback 2026-12-18, «Sr. Rebola» → «Sr. Joaquim Rebelo»): table id `rebola` → `rebelo`, file `illus_rebola.svg` → `illus_rebelo.svg` (identical 39 359-byte artwork, renamed without content change), display name «Sr. Joaquim Rebola» → «Sr. Joaquim Rebelo». Legacy scene/proof IDs (e.g. `28-scene-ultimo-servico-rebola` in `scripts/proof.mjs`) and dated QA history are intentionally unchanged. Regression guard: `tests/credits.test.ts` («lists exactly the shipped illus_* SVG filenames in notices §5») compares the `THIRD-PARTY-NOTICES.md` §5 `illus_*` list with the shipped `public/portraits/` SVG filenames.
