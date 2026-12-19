# Core-closure audit — VISUAL CRAFT and VISUAL/HISTORICAL FIDELITY (2026-12-19)

**Requested by:** CEO André Santos («visual quality and factual fidelity are weak»).
**Scope:** `src/ui/styles.css` + visual components (StrategicMap/MapGlyph/ViewRail, TheatreMap/TheatreView/theatreMap.css, Portrait/PhotoLightbox, Archive, Credits/CreditLinks/creditText), `public/` assets + manifests, `proof/` screenshots + `summary.json` + `a11y-report.json`, `plan/v04-visual-map-journal.md`, `research/sources/`, `research/assets/geo/`, `research/history/` dossiers.
**Method:** read-only inspection of code/assets/docs; pixel inspection of committed proof screenshots (ImageMagick crops); targeted read-only runtime measurements against the existing `dist/` build on private port 4194 (Playwright, no repo files modified, server stopped afterwards); cross-check of every map place-name/figure against the project's own history dossiers. No product code, content, tests, proof artifacts or plan docs were edited; nothing committed. No historical fact was asserted from memory — every fidelity claim below cites a repo dossier or artifact.
**Baseline:** `master` @ `bc4ab6e` (code `eadbad0`), proof 323 shots / 82 scenes / 35 turns / 0 console errors / 0 overflow; a11y 0/11 failures.

---

## 1. Current-state rating and closure status

| Dimension | Rating | Closure status |
|---|---|---|
| **Visual craft** (hierarchy, period art direction, legibility, consistency) | **6.5 / 10** | **major** — one pixel-confirmed legibility regression on a core screen (Archive) that all gates missed, plus several minors; the underlying art direction is strong and coherent |
| **Visual/historical fidelity** (map/portrait/place accuracy, credits/licences) | **7.5 / 10** | **major** for credits/licences (open items the project's own docs mark release-gating); **minor** for depicted facts (well-grounded and test-backed) |
| **Overall** | **7.0 / 10** | **major** (fix before release; not a blocker — core loop and most surfaces are sound) |

**On the CEO's claim:** the blanket statement «visual quality is weak» is **not supported as an objective claim** — the blind independent evaluation scored visual consistency/craft **8.5/10** (`research/qa/2026-12-18-blind-independent-evaluation.md`, recorded in `plan/CONTEXT.md`), and the period art direction is consistent across start/briefing/scene/war-room/maps/credits (see §3 Strengths). What *is* objectively true: (a) one real, user-visible legibility defect (F1) plus map-label collisions (F2) and inline-map legibility limits (F3); (b) release-gating licence verifications still open (F7); (c) a density/taste gap on scene screens that matches the external playtest feedback #8 (T1). Defects and taste are separated in §2/§4 — the fix list in §5 targets only the objective items; the taste items are CEO decisions (§6).

---

## 2. Findings — objective defects (evidence-backed)

### F1 — MAJOR: Archive list text overlap (legibility regression introduced by the B8 touch-target fix)
- **Symptom:** in the Archive modal's left list, when an entry's italic kicker wraps to two lines, the second line collides with the next entry's bold title. Pixel-confirmed in committed proof artifacts: `proof/12-archive.png` («1969» over «Marcelo Caetano», «1980» over «Henrique Galvão», «1965» over «Manuel Vassalo e Silva») and `proof/12c-archive-place-photo.png` («Cidadania, trabalho, terra e ensino" overlapped by «A Guiné»; «(1961)» over «Goa, Damão e Diu»).
- **Measured on the `dist/` build, 1440×900, Pessoas tab (31 items):** list client height 587 px vs scroll height 1463 px; **17 of 31 items shrunk to exactly 44 px** while their content needs 61 px; **16 pairwise text collisions of 7 px each** (e.g. item «Alberto Franco Nogueira» span bottom 479 vs next item «Marcelo Caetano» strong top 464). Computed style on every item: `min-height: 44px`, `flex-shrink: 1`.
- **Root cause (code):** `.archive-list` is a height-constrained column flex container (`src/ui/styles.css:2296–2305`) inside the fixed-height modal (`src/ui/styles.css:2233` `height: min(720px, 88vh)`). Flex items default to `flex-shrink: 1`; the automatic content-based `min-height: auto` would normally prevent shrinking below content — but the B8 remediation added a **global, unscoped** rule `.archive-item { min-height: 44px; }` at `src/ui/styles.css:7621–7623` (outside any media query, unlike the neighbouring coarse-pointer rules at `src/ui/styles.css:7653+`), which replaces the automatic minimum with a 44 px floor → items shrink, button content overflows (buttons don't clip) and overlaps the next item.
- **Why the gates missed it:** proof's overflow check only measures **document-level horizontal** overflow (`scripts/proof.mjs:54–64`: `scrollWidth > innerWidth || scrollX !== 0`); no assertion covers intra-container vertical overlap. `tests/ui-audit.test.ts` covers copy/treasury/dedupe, not layout overlap.
- **Fix verified live (read-only style injection):** adding `.archive-item { flex-shrink: 0; }` → **0 shrunk items, 0 overlaps**, list scrolls correctly (scrollHeight 2008 px). One-line CSS fix.

### F2 — MINOR–MAJOR: theatre-map annotation collision on `guine_como` (Tridente map)
- **Symptom:** the annotation «a noroeste, fora da carta» runs through the rotated «OCEANO ATLÂNTICO» label; «Bissau» crowds the same area. Pixel-confirmed in `proof/71a-scene-tridente-teatro.png` (inline map, zoomed crop).
- **Code:** `src/content/era1961/theatre/maps.ts:236–237` — `{ x: 250, y: 330, text: 'OCEANO ATLÂNTICO', rotate: -12 }` and `{ x: 118, y: 344, text: 'a noroeste, fora da carta', anchor: 'start' }` occupy intersecting rects in viewBox units.
- **Root cause:** `TheatreMap.tsx` `layoutCallouts()` (lines ~160–240) collision-solves **callouts only**; point labels and annotations are fixed authored positions with no annotation-vs-annotation or label-vs-annotation check. `tests/theatre-maps.test.ts:71–86` asserts only that points/vias/annotations are *inside the viewBox with margin* — not pairwise overlap.

### F3 — MINOR: inline theatre-map legibility at small render widths
- At inline size (~570 px wide for a 1000-unit viewBox, `proof/71a-scene-tridente-teatro.png`), callout body text renders ≈9–11 px and dense clusters (Dembos in `angola_norte`, Como islands) are small; the v04 spec targeted «desktop labels stay ≥ 12px rendered» (`plan/v04-visual-map-journal.md` §6). The expanded modal (`proof/71a-theatre-map-expanded.png`) and zoom controls (`theatreZoom.ts`) mitigate this; the inline default is the weak point. Mobile ≤760 px numbered-pins behaviour exists per spec but was not re-verified visually in this audit beyond `proof/19e-mobile-map-132.png` (strategic map, legible).

### F4 — MINOR: dead assets shipped in every build (~480 KB)
- **10 orphan `illus_*.svg`** (`illus_caetano/calvao/deslandes/kaulza/moniz/nogueira/otelo/soares/spinola/vassalo.svg`, ~312 KB total) exist in `public/portraits/` but are referenced **nowhere in `src`/tests/scripts** (only in `research/sources/2026-12-17-credits-final.md` §3.2, which documents them as intentional «alternates», and plan logs). Vite copies `public/` wholesale → they ship in web/Pages/APK builds (`dist/portraits` = 3.0 MB total).
- **`neto.jpg` (168 KB) + `PORTRAITS.neto` (`src/content/era1961/portraits.ts:86`) + credits row (`src/content/credits.ts:77`) are never rendered in-game**: no `SPEAKER_PORTRAITS`/`CODEX_PORTRAITS` entry and no content reference (repo-wide grep for `'neto'` hits only those two files). Meanwhile the MPLA codex entry names Agostinho Neto (`src/content/era1961/codex.ts:256`) but shows no portrait — a small content gap as well as dead weight.
- All 36 `illus_*.svg` were re-scanned: pure vector, no external refs/`<image>`/`<script>` (only the SVG xmlns) — clean, so deletion is safe.

### F5 — MINOR (fidelity nuance): strategic-map panels use independent per-country scales
- `scripts/build-strategic-map-geo.mjs:178` computes `scale` **per country** from that country's own bounds, fitting each into the shared 120×80 card → Portugal and Angola fill similar card area although Angola is ~13× larger; cross-panel size comparison misleads. `research/assets/geo/README.md` says «preserving true proportions (never stretched)» — true per country (aspect), not across panels. The honesty note `map.honesty` = «Esquema · sem precisão provincial» (`src/i18n.tsx:618`) does not cover inter-panel scale. Outlines themselves are correct: mainland Portugal; Angola + Cabinda exclave; Guiné-Bissau + 11 Bijagós islands (`src/content/era1961/strategicMapGeo.generated.ts`; guarded by `tests/strategic-map-geo.test.ts`).

### F6 — OBSERVATION (very minor): two labelling conventions on the same War Room screen
- The three-theatre summary rows carry band labels (`src/ui/WarRoom.tsx:330–377`, `mapBandLabel`), while the detailed «Angola · dispositivo» panel shows raw numbers only (`src/ui/WarRoom.tsx:379–395`). Evidence: `proof/09-warroom-filled-t0.png` (zoomed crops). Not a bug (summary vs detail), but unifying would improve consistency. No band-value inconsistency was found: 88%→«Sólida» (≥75) and 58→«Condicionado» (45–64) match `MAP_BANDS` (`src/sim/strategicMap.ts:67,145–157`); the strategic map correctly shows 68→«Disputada» (`proof/19e-mobile-map-132.png`).

### F7 — MAJOR (release-gating per project's own docs): open credits/licence verifications
- **6 `[to verify]` PD rationales/licence URLs** — photos `salazar`, `tomas`, `galvao`, `delgado`, `cabral` and place `bissau`: `research/sources/2026-12-17-credits-final.md` §3.1 table + §3.4 item 1 («must be resolved/archived before release»). In-game these rows show a source link but **no licence link** (`portraits.ts`/`places.ts` entries lack `licenseUrl`) — honest, but the PD basis is unverified.
- **`spinola.jpg` RTP-origin question under D16** — pending CEO/counsel: `research/sources/2026-12-17-rights-credits-register.md:75,113–114`; `credits-final.md` §3.4 item 2 (keep with clearance or drop to `illus_spinola.svg`).
- **4 CC BY-SA share-alike confirmations** (`roberto`, `soares`, `otelo`, `goa`) pending counsel — `credits-final.md` §3.4 item 4.
- `cabral.jpg` «PNG-in-JPG» (`credits-final.md` §3.4 item 3) appears **resolved at HEAD**: `file(1)` reports a real baseline JPEG 700×817 — verify and close the item.
- **Documentation debt:** `research/sources/portraits-manifest.json` still holds only the original **8** photos; the other 10 distributed photos exist only in the Markdown table (rights register gap (b), `…rights-credits-register.md:84`, still open).
- **Verified clean:** D16 no-RTP-media holds (0 audio/video files repo-wide; RTP = credited outbound links only, rights register §7); Natural Earth PD credited in `THIRD-PARTY-NOTICES.md:461–468` + `research/assets/geo/README.md`; fonts (OFL/Apache) noticed at `THIRD-PARTY-NOTICES.md:55–67`; all 18 portrait photos exactly 700×817 (6:7 guard); modern place photos explicitly labelled «vista actual / de 2015 / de 2014» (`src/content/era1961/places.ts`).

### F8 — VERIFICATION GAP: v04's greyscale gate was never implemented
- `plan/v04-visual-map-journal.md` §7 evidence gate requires a «greyscale/patterns check» for the V1 map; `scripts/proof.mjs` contains **no greyscale/grayscale step** (grep: none). Patterns + text labels + numbers mitigate colour-only reliance (and a11y contrast checks pass 0/11), but the promised gate is absent.

---

## 3. Strengths (observed evidence — the base is strong)

- **S1 Period art direction is coherent and consistent:** paper/ink/oxblood/bottle-green/gold tokens (`src/ui/styles.css:6–31`), EB Garamond + Playfair Display + Special Elite + Barlow Condensed; newspaper briefing with masthead, correct dateline («PORTUGAL · QUARTA-FEIRA, 25 DE JANEIRO DE 1961 · 10 CENTAVOS» — 25 Jan 1961 was indeed a Wednesday), RESERVADO-stamped memo (`proof/05-briefing-1961-I.png`); grouped start screen (`proof/01-start.png`); credits modal with 23 rows, source/licence links, change notes, EN localisation, real repo URLs, no placeholders (`proof/01d-credits.png`, `proof/01e-credits-en.png`; proof log «credits modal ok: 18 portraits + 5 places, 40 external links»).
- **S2 Theatre maps are well-grounded:** Natural Earth 1:10m PD base geometry, vendored + documented (`research/assets/geo/README.md`; `THIRD-PARTY-NOTICES.md:461–468`); **23 georeferenced anchor points projection-tested** (`tests/theatre-maps.test.ts:98–128` asserts `projectGeoPoint` alignment, ≥20 required); staff-map cartouche, conventions key, date stamp, leader-line callouts with **public source labels** («Fonte: Dossier de Operações, §4.1» — B7 fix working, `proof/71a-theatre-map-expanded.png`); every map labelled «Esquema · sem escala» (`maps.ts` cartouches).
- **S3 Map place-names/figures match the project's own dossiers** (cross-checked, not from memory): «Carmona (Uíge)» per operations dossier lines 134/597; «Nova Lisboa (Huambo)», «Sá da Bandeira (Lubango)», «São Salvador do Congo» period names; Nó Górdio bases A Gungunhana / B Moçambique / C Nampula + Mueda/Nangololo/Miteda per `research/history/2026-12-16-dossier-v2-1963-1974.md:504–506`; Wiriyamu/Chawola/Joawo «Tete district south of Tete city» per operations dossier:121 (map places them just south of Tete); Tridente Caiar/Como/Catungo/Catió/Cachil per operations dossier:114; Mar Verde staging at Ilha de Soga (Bijagós) with the «~300 km NW» annotation matching the dossier's documented distance range «~220–300 km» (operations dossier:350 — note the dossier flags a 220 vs 300 km source conflict; the map silently picks the higher figure, see P6).
- **S4 Strategic map:** real Natural Earth outlines incl. Cabinda + Bijagós; layers with pattern + text label + raw number (never colour alone), visible text alternative, polite live status, `aria-pressed` layer buttons (`src/ui/StrategicMap.tsx`); honest closed-front handling («A frente ainda não abriu», `proof/09-warroom-filled-t0.png`, `proof/19e-mobile-map-132.png`).
- **S5 Atrocity restraint on maps:** Marosca/Wiriyamu rendered documentarily, no graphic detail, no invented casualty counts; content test forbids `kind: 'baixas'` callouts there (`tests/theatre-maps.test.ts` ~line 298; `plan/v04-visual-map-journal.md` §6).
- **S6 Portraits:** house rule enforced in code — real photos carry photographer credit + source/licence/change links; illustrations labelled «Ilustração» / «Personagem ficcional · ilustração», never a photographer credit (`src/ui/Portrait.tsx`; `src/content/era1961/portraits.ts` header comment); 44 portraits = 18 photos + 26 wired SVG illustrations; click-to-zoom lightbox with credit/licence (`proof/12d-archive-photo-lightbox.png`).
- **S7 Accessibility engineering:** a11y audit 0 failures / 11 checks (`proof/a11y-report.json`); ≥44 px touch targets; reduced-motion CSS; focus trap/restore; skip link; text alternatives for both maps.

---

## 4. Taste / preference items (NOT defects — separated per CEO instruction)

- **T1 Scene-screen density:** interlude/single-beat scene screens leave large empty areas (e.g. `proof/11b-scene-gente-que-vem-de-longe.png`, ~70 % empty below the card). This is **by design** — the rail is deliberately hidden on `prologue`/`scene`/`theatre` for reading focus (`plan/v04-visual-map-journal.md` §3.1) — and it matches external playtest feedback #8 («screen should be busier/fuller»). Whether to change it is a **CEO art-direction call**, not a bug fix.
- **T2 «Visual quality is weak» as a blanket claim:** contradicted by the blind evaluator's O6 = 8.5/10 and by S1–S7. The objective core of the complaint is F1–F3 + F7; the rest is taste (palette, type, photo-vs-illustration mix, density).
- **T3 Portrait mix (18 photos + 26 engraved-style SVG illustrations):** deliberate house rule with honest labelling; consistency is a matter of taste.
- **T4 Strategic-map Portugal silhouette sits small inside its wide card** (aspect-fit of a tall narrow country) — legibility nit, taste-level.

---

## 5. Root causes

- **R1 (process):** the B8 touch-target remediation applied `min-height: 44px` **globally** instead of scoping it to the coarse-pointer/mobile media query, and interacted with default `flex-shrink: 1` in height-constrained flex lists; simultaneously, proof's overflow gate only checks document-level **horizontal** overflow, so intra-container vertical collisions pass silently. → F1.
- **R2 (design/tooling):** theatre-map annotations and point labels are hand-authored fixed positions; the collision solver covers callouts only; tests assert bounds, not pairwise overlap. → F2 (and latent risk elsewhere, e.g. dense Dembos cluster).
- **R3 (asset lifecycle):** when photos replaced illustrations, the old SVGs stayed in `public/` (shipped wholesale by Vite); no unused-asset guard test exists. → F4.
- **R4 (tracking):** licence verification status lives in Markdown `[to verify]` markers; the machine-readable manifest was never extended to the 15 later photos. → F7/F8 documentation debt.
- **R5 (perception):** the CEO's «weak» impression likely blends the real defects (F1–F3, F7) with taste/density preferences (T1–T4) that need a product decision, not a code fix.

---

## 6. Improvement proposals — ordered by impact / effort

| # | Proposal | Impact | Effort | Verification steps |
|---|---|---|---|---|
| **P1** | **Fix F1:** add `flex-shrink: 0` to `.archive-item` (and/or move the `min-height: 44px` rule at `styles.css:7621` inside the `@media (max-width:1060px),(pointer:coarse)` block at `styles.css:7653`). **Add a proof assertion:** no pairwise text overlap inside `.archive-list` (and other scrollable lists) at 1440×900 and 390×844@132 %. | High (removes a visible defect on a core screen) | Trivial (1-line CSS + ~20-line proof check) | Re-run the measurement script (expected: 0 shrunk, 0 overlaps — already verified live via style injection); `npm run check` + full `npm run proof`; refresh `proof/12-archive.png`, `proof/12c-archive-place-photo.png`. |
| **P2** | **Fix F2:** move `a noroeste, fora da carta` (maps.ts:237, e.g. y 344→376 or anchor `end`) clear of the rotated `OCEANO ATLÂNTICO` (maps.ts:236); **extend `tests/theatre-maps.test.ts`** with a pairwise annotation/label overlap check (reuse the `labelRect` approximation from `TheatreMap.tsx`) so this class is guarded on all 6 maps. | High (map legibility) | Low | Screenshot diff of `71a-scene-tridente-teatro.png` + expanded Tridente map; new test green; full proof. |
| **P3** | **Close F7 (release-gating):** resolve/archive the 6 `[to verify]` PD rationales (Commons PD templates for salazar/tomas/galvao/delgado/cabral + bissau VOA PD basis); decide `spinola` under D16 (keep with counsel note **or** drop to `illus_spinola.svg` + remove photo credit); confirm the 4 CC BY-SA share-alike approach; extend `portraits-manifest.json` to all 18 photos + 5 places with a machine-readable `status` field; verify and close the `cabral.jpg` format item. | High (legal/release gate) | Medium (network checks + CEO/counsel decision on spinola/SA) | Each licence URL opened and archived; manifest JSON validated by a new guard test; credits modal re-verified PT/EN (proof already asserts no placeholders). |
| **P4** | **Clean F4:** delete the 10 orphan `illus_*.svg` from `public/portraits/` (optionally preserve under `research/assets/` as documented alternates); either wire `neto` into the MPLA codex entry (`CODEX_PORTRAITS`) or remove `neto.jpg` + `PORTRAITS.neto` + its credits row; add a guard test that every file in `public/portraits`/`public/places` is referenced. ~480 KB bundle saving. | Medium | Low | Guard test green; `dist/portraits` size delta logged; proof credits-modal row count updated if neto row removed (currently 18+5). |
| **P5** | **F3 inline map legibility:** raise minimum rendered label/callout font in the inline variant (or auto-offer «Ampliar» below a width threshold); keep expanded modal as the readable default on small screens. | Medium | Low–medium | Measure rendered font sizes at 1280 px and 390×844@132 %; proof screenshots of inline + expanded Tridente/Viriato. |
| **P6** | **F5/F6 honesty & consistency nits:** add «painéis em escalas diferentes» to `map.honesty`/`map.legendNote` (`src/i18n.tsx:613,618`) or implement a common cross-panel scale; unify band labels between the War Room summary rows and the Angola detail panel; on the Conacry map, either note the 220 km alternative or keep «~300 km» with a sourceRef (dossier:350 flags the conflict). | Low–medium | Low | i18n parity tests; proof string assertions; screenshot check of strategic map modal. |
| **P7** | **Implement F8:** add the v04-promised greyscale/patterns proof step (screenshot with `filter: grayscale(1)` of rail + expanded map) so colour-independence is objectively gated. | Low–medium | Low | New proof shots committed; gate green. |
| **P8** | **T1 (CEO-gated):** decide scene-screen density — show a compact context strip/rail on scene screens, or keep reading-focus emptiness; validate in the next CEO playtest. | Taste | CEO decision | Playtest feedback recorded in `research/qa/`. |

---

## 7. What the CEO must decide vs what the lead can decide

**CEO (André Santos):**
1. `spinola.jpg` RTP-origin under D16 — keep with counsel clearance or replace with `illus_spinola.svg` (F7/P3).
2. CC BY-SA share-alike approach for `roberto`/`soares`/`otelo`/`goa` (F7/P3) — counsel confirmation.
3. Wire Agostinho Neto's portrait into the MPLA codex entry **or** drop the unused asset+credit row (F4/P4) — content choice.
4. Scene-screen density / art-direction taste items T1–T4 (P8) — product taste, playtest-validated.
5. (Already open, unchanged) Q16 final title/publisher legal entity — `credits-final.md` §3.4 item 5.

**Lead (can decide and execute with the normal evidence gate):**
- P1 archive CSS fix + proof overlap assertion; P2 annotation move + overlap test; P4 dead-asset cleanup + guard test; P5 inline font sizing; P6 honesty-note wording + War Room label unification + Conacry distance note; P7 greyscale gate; manifest JSON extension mechanics (P3, after CEO/counsel answers on spinola/SA).

---

## 8. Verification needed (beyond the fixes above)

1. **Re-run the full gate after any fix:** `npm run check` (typecheck, ESLint 0, Vitest, build, a11y 0/11) + `npm run proof` (0 console errors / 0 overflow) — and note that proof's current overflow check (`scripts/proof.mjs:54–64`) cannot catch F1-class defects; the new overlap assertion (P1) is required.
2. **Re-measure the Archive list** at 1440×900, 1280×800, 390×844@132 % and @200 % text (script pattern used in this audit: compare each `.archive-item` `scrollHeight` vs `getBoundingClientRect().height` and pairwise span-vs-next-strong rects; expected post-fix: 0/0 at all sizes).
3. **Licence URL checks against Commons** (network): PD templates for salazar/tomas/galvao/delgado/cabral, VOA PD basis for bissau, spinola source page; archive rationale text next to each `[to verify]`.
4. **Visual re-check of all 6 theatre maps** at inline + expanded + 390@132 % after P2/P5 (label collisions, font sizes), incl. the dense Dembos cluster in `angola_norte`.
5. **Greyscale pass** (P7) on strategic map + one theatre map.
6. **Human playtest** for T1/T3/T4 (taste) — objective gates cannot settle them.
7. **Confirm `cabral.jpg` format item closed** (`file` already reports JPEG 700×817 at HEAD) and update `credits-final.md` §3.4 accordingly.

---

## Appendix A — measurement evidence (F1), reproducible

Read-only Playwright run against the existing `dist/` build served on `127.0.0.1:4194` (server stopped afterwards; no repo files changed):

- Before: `itemCount: 31, shrunk: 17, overlapCount: 16` (7 px each; first pairs: Nogueira→Caetano, Caetano→Galvão, Delgado→Vassalo, Deslandes→Mendes, Mendes→Mbala, Mbala→Padre Torres…), `listScrollH: 1463, listClientH: 587`; computed `min-height: 44px; flex-shrink: 1` on items.
- After injecting `.archive-item { flex-shrink: 0; }`: `shrunk: 0, overlapCount: 0, listScrollH: 2008` (list scrolls correctly).
- Pixel evidence in committed artifacts: `proof/12-archive.png`, `proof/12c-archive-place-photo.png` (crops inspected at 250–350 % zoom).

## Appendix B — files inspected (non-exhaustive)

`src/ui/styles.css` (tokens :6–31; archive :2230–2343, :7591–7667; portraits :3056–3117; newspaper :881–986; V1 map :5764–7432), `src/ui/StrategicMap.tsx`, `MapGlyph.tsx`, `ViewRail.tsx`, `TheatreMap.tsx`, `theatreMap.css`, `TheatreView.tsx`, `Portrait.tsx`, `PhotoLightbox.tsx`, `Archive.tsx`, `Credits.tsx`, `CreditLinks.tsx`, `creditText.ts`, `sourceRef.ts`, `WarRoom.tsx:330–395`, `src/content/era1961/portraits.ts` (44 entries), `places.ts`, `credits.ts`, `mapMarkers.ts` (26 flag markers), `theatre/maps.ts` (6 maps, 77 points, 63 routes), `strategicMapGeo.generated.ts`, `theatre/geo.generated.ts`, `src/sim/strategicMap.ts` (`MAP_BANDS:67`, `bandFor:145`), `src/i18n.tsx:609–623`, `scripts/build-theatre-maps.mjs`, `scripts/build-strategic-map-geo.mjs:178`, `scripts/proof.mjs:54–64`, `tests/theatre-maps.test.ts:71–128,~298`, `tests/strategic-map-geo.test.ts`, `tests/ui-audit.test.ts`, `public/portraits/*` (18 jpg 700×817 + 36 svg), `public/places/*` (5 jpg), `research/sources/portraits-manifest.json` (8 entries), `places-manifest.json` (5), `2026-12-17-credits-final.md` §3.1–3.4, `2026-12-17-rights-credits-register.md` (:75,:84,:110–126), `research/assets/geo/README.md` + geojson extracts, `THIRD-PARTY-NOTICES.md:55–67,461–468`, `research/history/2026-12-16-operations-dossier.md` (:114,:119,:121,:134,:350,:575,:597), `research/history/2026-12-16-dossier-v2-1963-1974.md:504–506`, `plan/v04-visual-map-journal.md`, proof screenshots listed above + `proof/summary.json`, `proof/a11y-report.json`.

*Audit performed read-only on 2026-12-19; no product code, content, tests, proof artifacts or plan docs modified; no commits made.*
