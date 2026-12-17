# Original illustrated portraits — real figures, set B — 2026-12-17

Art & Interface task (subagent, real figures B): original, hand-crafted vector illustrations for 11 real historical figures. Files were written to `public/portraits/illus_<id>.svg`. No source code, `portraits.ts`, CSS, tests, docs, photo files or other agents' illustrations were edited; nothing was committed.

These are **original editorial illustrations, not photographs**: they are not derived from, traced from or pixel-copied from any photograph, carry **no photographer credit**, and require no photo licence. They match the house style established in `public/portraits/illus_mendes.svg` (aged cream paper, gilded arched niche, sunburst medallion, olive/ochre duotone palette, engraved hatching, stylised dignified bust with minimal features). Palette tones use each figure's `tone` value already declared in `src/content/era1961/portraits.ts`.

## Files

| id | Person | File | Bytes | SHA-256 |
|---|---|---|---|---|
| `rebocho` | Camilo Rebocho Vaz | `public/portraits/illus_rebocho.svg` | 31,726 | `f6b01cbe62b59e64fbd3b299772bb86cec53ced12bfa60de51a1a6fe08dd3017` |
| `almeida` | José Augusto da Costa Almeida | `public/portraits/illus_almeida.svg` | 25,628 | `9354ca9c6197558de5430b9ab2e5a0303d8353c0d95a679127d552ab8d17f85d` |
| `vasco` | Vasco António Martins Rodrigues | `public/portraits/illus_vasco.svg` | 28,771 | `6ef480554ffe12c42dc95284f9703248d2a44403764aa93a65990fac5719389c` |
| `costagomes` | Francisco da Costa Gomes | `public/portraits/illus_costagomes.svg` | 30,526 | `4b31c43d7993ae3f99428fc4817a3d80372ded4a3e829c1abc2e20183cf9f45c` |
| `soares` | Mário Soares | `public/portraits/illus_soares.svg` | 30,000 | `7a2bedf93e621f2a5a40026408e1b91c8ec59e124566817aa64fa52fe045b348` |
| `goncalves` | Vasco Gonçalves | `public/portraits/illus_goncalves.svg` | 31,303 | `cda3d1e517a0d0058d4e75337d8cb1a19d52fec48b601be825aa3e7d1cecac2a` |
| `otelo` | Otelo Saraiva de Carvalho | `public/portraits/illus_otelo.svg` | 32,565 | `2eddfb9dfa296e12cce00093868a818d2a8d193c227f68f278b608020f5623d9` |
| `eanes` | António Ramalho Eanes | `public/portraits/illus_eanes.svg` | 29,365 | `1e7a1fb85e9622e2432f7a84bf6060fd2775449db98491a4d6a4b8c4afa4b4b1` |
| `cavaleiro` | Fernando Cavaleiro | `public/portraits/illus_cavaleiro.svg` | 29,368 | `ce5d137dff70379c5ce28951213bd013726c9b7aa9bf6899662e13818962c854` |
| `calvao` | Alpoim Calvão | `public/portraits/illus_calvao.svg` | 23,671 | `e756873fbf481784c6df637b75b49634aaf2177069b752928cdcf26e2167a35d` |
| `kaulza` | Kaúlza de Arriaga | `public/portraits/illus_kaulza.svg` | 30,905 | `681b627dfcca2e75cdc366d602bb6bac1151b8b4fdb894ad79dbbbe71c082cb2` |

## Design notes (interpretive choices, distinct silhouettes)

- **`rebocho`** — Army peaked cap with general's badge, khaki-olive governor's tunic, crimson collar tabs, four-star epaulettes, two medal rows and gold aiguillette; stern, grey at the temples, clean-shaven, ~50.
- **`almeida`** — Dark slate civilian suit, white shirt, ochre dotted tie and pocket square; silver-grey receding side-parted hair and round spectacles; mild, thoughtful expression.
- **`vasco`** — Navy double-breasted tunic with gold buttons, rank-striped shoulder boards and gold lapel lace; white-topped naval peaked cap with gold anchor badge; clean-shaven, ~45.
- **`costagomes`** — Bare-headed, gaunt long face with hollow cheeks and deep nasolabial folds; grey hair swept back; austere olive-green general's tunic with crimson tabs and two medal rows; ~60.
- **`soares`** — Mid-1970s bearded Soares: full dark beard and moustache, thick swept-back dark hair, dark charcoal suit with striped brick-red tie and white pocket square; ~50. (He was clean-shaven as PM 1976–78; the bearded 1974–76 reading matches the brief and gives a distinct silhouette.)
- **`goncalves`** — Round, fuller face; thick silver-white hair swept back; heavy dark-rimmed rectangular glasses; four-star olive general's tunic with crimson tabs; calm, avuncular.
- **`otelo`** — Younger officer (~40): dark receding hair, dark circle beard (moustache + chin) and red carnation on the lapel; warm brown-olive tunic with major's stars/rosette.
- **`eanes`** — Clean-shaven, dark receding hair, heavy dark brows, strong jaw and faint smile; deep-green tunic with crimson tabs, major's stars/rosette and ribbon bar. **Deviation from the brief's tentative "moustache" hint:** the 1983 White House official portrait of Ramalho Eanes (freely viewable reference, not copied) shows him clean-shaven with dark hair and heavy brows, so the illustration follows the documented appearance.
- **`cavaleiro`** — Cavalry tenente-coronel, ~42: neat side-parted dark hair, clean-shaven, olive tunic with gold collar tabs, three stars and a brown leather crossbelt with brass buckle — the crossbelt gives him a unique silhouette among the uniforms.
- **`calvao`** — Discreet dark navy double-breasted civilian suit, white shirt, dark striped tie and slim pocket square; receding slicked dark hair, heavy brows, strong clean-shaven jaw. Based on his documented pre-1965 look (first lieutenant, clean-shaven, receding hair, heavy brows — see the PD reference now in `public/portraits/calvao.jpg`), not on any copied photo.
- **`kaulza`** — Balding close-cropped grey hair with high forehead, broad heavy face and thick neck, thick brows, clean-shaven, no glasses; broad-shouldered khaki-olive general's tunic with three medal rows, crimson tabs and a gold neck star.

Lighter public references consulted only to check well-known appearance facts (age, hair, glasses, facial hair, uniform/decoration type): Wikipedia/Wikidata summaries and, for Eanes and Calvão, the PD/White House files already in `public/portraits/` (`eanes.jpg`, `calvao.jpg`, `kaulza.jpg`). No image data was embedded, traced or reused.

## Verification

- All 11 files parse as XML (`xml.etree.ElementTree`), have `viewBox="0 0 600 700"`, no `<text>`, no `<image>`, no `<script>`, no `href`/`xlink`, no external URLs or fonts; every `url(#...)` reference resolves within its file and all `id` values are unique per file. Sizes are 23–32 KB (limit 60 KB).
- Rendered with `rsvg-convert` (librsvg) and cross-checked in headless Chromium (Playwright, `file://` page); both render identically, including the `fclip` face-clip used for the beards in `soares` and `otelo`.
- Contact sheet (ImageMagick montage of 420 px PNGs, 4 columns): `/tmp/opencode/illustrations-real-b-contact.png`; browser contact sheet: `/tmp/opencode/illustrations-real-b-contact-browser.png`.
- Generator sources (not in repo): `/tmp/opencode/illus_real_b/` (`lib.py`, `helpers.py`, `faces.py`, `realb.py`, `build.py`).

## Caveats / weak spots

- Likenesses are stylised and generic enough to be plausible period portraits rather than photographic likenesses; `rebocho`, `almeida`, `vasco` and `cavaleiro` have little or no freely available portrait reference, so their faces are original interpretations built from role, age and era-appropriate dress.
- `eanes`, `cavaleiro` and `calvao` share a similar clean-shaven, dark-haired look; they are separated by uniform (plain green tunic vs crossbelt cavalry tunic vs double-breasted civilian suit), hair and brows.
- `soares` carries the most interpretive feature (full dark beard); if a clean-shaven 1976 reading is preferred, the beard layer can be removed in the generator and re-rendered.
- `otelo` is shown with a circle beard (moustache + chin), per the brief and common 1974–75 depictions; his 1976 photograph (`public/portraits/otelo.jpg`) shows him clean-shaven, so this is a period choice, not a 1976 likeness.

## Status

- **Completed (11/11):** `rebocho`, `almeida`, `vasco`, `costagomes`, `soares`, `goncalves`, `otelo`, `eanes`, `cavaleiro`, `calvao`, `kaulza`.
- **Contact sheet:** `/tmp/opencode/illustrations-real-b-contact.png`.
