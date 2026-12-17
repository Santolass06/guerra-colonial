# Illustrated portraits — real historical figures (set A) — 2026-12-17

Art & Interface task: original, hand-authored SVG bust portraits for 11 real historical figures of the 1961–74 era, used as fallback or matching art where a free photograph is unavailable or unsuitable. Files were written to `public/portraits/illus_<id>.svg`; no source code, `portraits.ts`, CSS, tests, docs or other agents' files were edited.

**These are original illustrations, not photographs. They carry no photographer credit, no photo licence and no source-image reuse.** Public appearance details (age, hair, glasses, moustache, uniform colour, decorations, headgear) were checked lightly against public biographical summaries and reference portraits only; every line and shape is drawn in code in the house style set by `public/portraits/illus_mendes.svg` (aged cream paper, olive/ochre/umber duotone, gilded arch and sunburst medallion, engraved hatching, flat-vector editorial bust).

## Files

| id | Person | Role in game | File | Bytes | Visual notes (illustrated interpretation) |
|---|---|---|---|---|---|
| `moniz` | Júlio Botelho Moniz | General, Ministro da Defesa Nacional (1958–61) | `public/portraits/illus_moniz.svg` | 31 913 | ~60; balding, round dark-rimmed spectacles, stern; umber-olive high-collar general's tunic, gold oak-leaf collar, 4 stars, ribbon rows and two medals. |
| `nogueira` | Alberto Franco Nogueira | Ministro dos Negócios Estrangeiros (1961–69) | `public/portraits/illus_nogueira.svg` | 24 259 | ~45–50; sleek dark slicked hair with receding temples, strong dark brows, clean-shaven; slate-blue suit, white shirt, dark striped tie. |
| `caetano` | Marcelo Caetano | Presidente do Conselho (1968–74) | `public/portraits/illus_caetano.svg` | 28 741 | ~60–68; grey balding temples, thick dark rectangular glasses, full cheeks, faint smile; charcoal three-button suit with wide lapels, dotted warm-brown tie, pocket square. |
| `vassalo` | Manuel Vassalo e Silva | Governador-Geral da Índia (1958–61) | `public/portraits/illus_vassalo.svg` | 30 583 | ~61; short grey hair, clean-shaven, firm; white tropical high-collar tunic, gold collar stars and shoulder boards, order star and medal group. |
| `liborio` | General Monteiro Libório | General, comandante em Angola (1961) | `public/portraits/illus_liborio.svg` | 31 888 | ~60; olive peaked cap with army badge, full grey moustache, weathered face; olive general's tunic with scarlet collar tabs, 4 stars, ribbons and medals. |
| `lopesalves` | Vasco Lopes Alves | Contra-almirante, Ministro do Ultramar (1961) | `public/portraits/illus_lopesalves.svg` | 31 705 | ~50; white-topped admiral's cap with gold anchor badge, dark hair, clean-shaven; deep navy open-collar jacket, striped tie, gold rank bars, cuff lace, ribbons. |
| `tavares` | Álvaro da Silva Tavares | Governador-Geral de Angola (1960–61) | `public/portraits/illus_tavares.svg` | 24 346 | ~46; high forehead, dark receding hair combed back with grey at temples, clean-shaven; grey-green three-piece suit (waistcoat visible), white shirt, dark umber tie. |
| `deslandes` | Venâncio Deslandes | General piloto-aviador, Governador de Angola (1961–62) | `public/portraits/illus_deslandes.svg` | 35 661 | ~64; blue-grey peaked cap with gold winged badge, grey temples, lean lined face; blue-grey service dress, 4 stars, pilot-wings badge, ribbons and medals. |
| `silvino` | Silvino Silvério Marques | Coronel, Governador de Angola (1962–66) | `public/portraits/illus_silvino.svg` | 31 443 | ~44–48; green beret with army badge, dark hair, firm jaw, clean-shaven; olive open-collar service dress, dotted olive tie, 3 stars, ribbons and medals. |
| `schulz` | Arnaldo Schulz | Brigadeiro, Governador da Guiné (1964–68) | `public/portraits/illus_schulz.svg` | 32 205 | ~54; white peaked cap with army badge, round full-cheeked face, clean-shaven, stern; white tropical open-collar tunic, dark green striped tie, 3 stars, medal group and two order stars. |
| `spinola` | António de Spínola | Brigadeiro, Governador da Guiné (1968–73), Presidente (1974) | `public/portraits/illus_spinola.svg` | 36 121 | ~55–64; swept-back grey hair, heavy brows, thin clipped moustache, monocle with cord, aquiline nose; dark dress tunic with gold collar tabs, ochre sash, gold cuff lace, order chain, breast star and medals. |

## Technical validation (2026-12-17)

All 11 files checked with a Python XML parser and string scan:

- Well-formed standalone XML; root `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">` (6:7 portrait).
- Between 24 KB and 37 KB each (limit 60 KB).
- No `<text>`, `<image>`, `<use>`, `<style>`, scripts, fonts, `font-family`, `href`, or external references; every shape and gradient is inline SVG.
- No text baked into the image; no photographer credit (illustrations are credited only as "Ilustração" by the UI rule).

## Rendering and review

Rendered with `rsvg-convert` to PNG and reviewed as a contact sheet at `/tmp/opencode/illustrations-real-a-contact.png` (built from `/tmp/opencode/illus-real/sheet.html` via headless Chromium). Generator sources live outside the repo in `/tmp/opencode/illus-real/` (`rlib.py`, `c_<id>.py`, `build.py`) and are not committed; the SVG files are the deliverable.

## Known limits

- These are stylised editorial interpretations, not forensic likenesses; uniforms and decorations are simplified to period-plausible silhouettes (star counts and medal racks are indicative, not exact award lists).
- `silvino` (no known free reference portrait) is based on public biographical facts only (age, rank, post, era); facial details and the green beret are a respectful period interpretation.
- `tavares` is the most generic civilian silhouette of the set; distinct from `nogueira` mainly through the waistcoat, greener suit and receding hairline.
- Reference portraits viewed during research were used only to confirm publicly documented features (e.g. Botelho Moniz's round glasses and baldness, Caetano's thick-rimmed glasses, Spínola's monocle and moustache, Vassalo e Silva's white tunic, Schulz's white cap and decorations); nothing was traced or embedded.
