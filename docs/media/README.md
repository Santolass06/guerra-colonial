# docs/media — README & landing media

Visual assets for the GitHub README / landing presentation of **Quinto Império — História de Semi-Ficção Portuguesa** (EN: **Quinto Império — A Semi-Fictional History of Portugal**). New files only; nothing in the app imports them.

| File | Size | Purpose |
|---|---|---|
| `hero.png` | 1600×800, 676 KB | Primary README hero (PT): kicker «HISTÓRIA DE SEMI-FICÇÃO PORTUGUESA», two-line gold title «QUINTO / IMPÉRIO», campaign line «LIVROS I–VI · 1961–1976», tagline «A Guerra Colonial e o PREC. Cada decisão deixa marca.» |
| `hero-en.png` | 1600×800, 674 KB | English hero: kicker «A SEMI-FICTIONAL HISTORY OF PORTUGAL», title «QUINTO / IMPÉRIO», «BOOKS I–VI · 1961–1976», tagline «The Colonial War and the PREC. Every decision leaves a mark.» Same composition, EN typography and collage copy. |
| `social-preview.png` | 1280×640, 439 KB | Open Graph / GitHub social preview (PT hero at native 1280×640, same 2:1 framing). Upload under repo Settings → Social preview. |
| `divider.svg` | 1200×40, 2 KB | Period section rule (ochre «#b08a44», transparent background; reads on white, paper and `#152620`). Use as `<img src="docs/media/divider.svg" alt="" width="100%">`. |
| `demo-storyboard.md` | — | 8-shot, 29.5 s gameplay demo storyboard (plus 20 s cutdown): screens to capture, PT captions, pacing, capture notes. |
| `src/hero.html`, `src/render-hero.mjs` | — | Source of the three PNGs and the Playwright renderer (`?lang=pt|en`, CSS zoom for 1280×640). |

## Composition

Left 940 px: deep-green cover plate with gold kicker (Barlow Condensed), a two-line gold-gradient Playfair Display 900 lockup «QUINTO / IMPÉRIO» auto-fitted to 784 px, EB Garamond italic tagline, and feature strip (35 turns · 81 scenes · 14 operations · 82 archive entries). Right 660 px: aged-paper archive desk with four pinned artefacts — a *Diário da Nação* front-page clipping (25 January 1961, «O Santa Maria continua desaparecido»), an engraved print of Capitão Álvaro Mendes, a schematic «Teatro de Operações» map (Lisboa → Guiné, Angola, Moçambique), a duotoned photo print of Lisboa, and a rubber stamp («RESERVADO» / «CONFIDENTIAL»). Palette follows `src/ui/styles.css`: paper `#ede3cf`, ink `#1f1b16`, oxblood `#7c2d23`, bottle-green `#213a31`/`#152620`, gold `#b08a44`/`#d9c08a`. Fonts: Playfair Display, Barlow Condensed, EB Garamond, Special Elite (SIL OFL 1.1, via `node_modules/@fontsource`). PT copy follows pre-1990 orthography; no other games are mentioned.

Lockup notes: the title lines use `background-clip: text` with a gradient; keep `line-height` at `.98` (not tighter) so Chromium does not clip the acute accent on «IMPÉRIO». Both lines are sized together from the wider line («IMPÉRIO»); the kicker auto-shrinks only if a longer string exceeds the 784 px column.

## Assets, credits & licences

- **`public/portraits/illus_mendes.svg`** (engraved print): original SVG illustration, fictional character. Caption flags him as «personagem ficcional» / «fictional character»; no photographer credit (house rule for illustrations).
- **`public/places/lisboa.jpg`** (photo print): «Praça do Comércio (Lisboa)», photo by **Deensel**, **CC BY 2.0**, via Wikimedia Commons (`File:Aerial_view_of_Praça_do_Comércio_and_Baixa_Pombalina_(cropped_and_retouched).jpg`). Changes in the hero: crop to 266×164, sepia duotone/multiply treatment, halftone dot overlay, framing and rotation. Credit is printed on the photo print («Foto: Deensel · CC BY 2.0» / «Photo: Deensel · CC BY 2.0») and repeated here.
- **Schematic map**: original drawing (routes, pins, compass, labels); coastline geometry derived from Natural Earth 1:50m land (`ne_50m_land`, public domain), simplified and restyled. Not a survey map; the label LISBOA uses a star marker.
- **Newspaper clipping, names and figures**: text adapted from the game's own prologue briefing (`O SANTA MARIA CONTINUA DESAPARECIDO`, *Diário da Nação* front page) and current README facts (prologue + 35 turns, 81 scenes, 14 operations, 82 Archive entries as of 2026-12-17). The EN clipping is a translation prepared for `hero-en.png`.
- **No real person is portrayed** in the hero artwork. No third-party stock or AI-generated imagery.

## Re-rendering

```bash
# from the repo root; needs Playwright's Chromium (CHROME_PATH or cached chromium-1248);
# the renderer launches Chromium with --no-sandbox
node docs/media/src/render-hero.mjs
# shrink truecolor screenshots to 256-colour palette PNGs (no visible loss; ~0.67 MB heroes)
for f in hero hero-en social-preview; do \
  magick docs/media/$f.png -strip +dither -colors 256 -define png:compression-level=9 docs/media/$f.png; \
done
```

Edit `DATA` in `src/hero.html` to change copy (kicker, title lines, campaign line, tagline, stats, newspaper text, map labels, photo credit). Typography scales automatically to the 784 px cover column; re-check renders for accent clipping if you change `line-height`. Re-upload `social-preview.png` in GitHub settings whenever the PT hero changes.

## Known limits

- The Lisboa photograph is a modern view, duotoned and halftoned for period texture; the caption names the place, not a 1961 date.
- Raster heroes are 8-bit palette PNGs (256 colours, no dither) — sized for GitHub (~0.66 MB each), with slight banding possible on the green/gold gradients at 200% zoom.
- `hero-en.png` is a full visual variant (not just translated text): the clipping, map labels, index card, stamp and stats strip are localised; the masthead keeps the period name *Diário da Nação*.
