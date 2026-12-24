<div align="center">

![Quinto Império — História de Semi-Ficção Portuguesa · Livros I–VI · 1961–1976](docs/media/hero.png)

# Quinto Império

**História de Semi-Ficção Portuguesa** · **Livros I–VI · 1961–1976** — a text-first narrative strategy game about the Portuguese Colonial War and the PREC.

[![CI](https://github.com/Santolass06/guerra-colonial/actions/workflows/ci.yml/badge.svg)](https://github.com/Santolass06/guerra-colonial/actions/workflows/ci.yml)
[![Playable demo](https://img.shields.io/badge/%E2%96%B6%20demo-play%20in%20browser-243b31)](https://santolass06.github.io/guerra-colonial/)
![Tests](https://img.shields.io/badge/tests-687%20passing%20%C2%B7%2068%20suites-3f6a4a)
![Languages](https://img.shields.io/badge/PT--PT%20AO90%20%C2%B7%20EN-bilingual-8a6d2f)
![Desktop](https://img.shields.io/badge/desktop-Tauri%20v2-4b3a2a)

> **Core status (2026-12-24):** the Lisbon campaign is feature-complete but not closure-signed. **R6 product/evidence commit `f8ba618fabc4f0554c03134e01b342f3ab5014d5` is local; this docs follow-up is uncommitted** on `core-closure-prototype` over `f8ba618fabc4f0554c03134e01b342f3ab5014d5`. Register revision 6 closes **only OI-11 for process/gate scope** at product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`; the five older process closures retain `8fad925b8e69eec1c53e4073f623544910e3a308`. The register is **16 open / 7 resolved / zero rights-cleared**; OI-10 and every external source/rights item remain open. The governed candidate gate passes **68 suites / 687 tests**, a11y **0/11**, **43 Python tests + 40/40 visual-rights checks**; proof records **375 capture events / 82 scenes / 35 turns / 1 natural alternative / 0 errors / 0 overflow**. Headless Firefox passes **19/19 checks / 11 gates** and visible Tauri debug **30/30 / 14 gates**, both bound to the same 74-file dist at `48dd3565dc70a422475ff64dea845019c5a03ab5614c62433c8a22d46ddce3f0`. Independent technical/complete reviews through turn 3 and staged-commit review turn 4 are SHIP; the post-verdict final gate passed and this docs follow-up awaits its own gate/review. **Nothing has been pushed.** CEO playtest/taste and interaction targets, fiscal tuning, human audio listening, external rights/source clearance, manual/target-platform checks or explicit CEO-accepted exclusions, and CC-1 acceptance remain open. See the [R6 evidence](research/qa/2026-12-24-core-closure-r6-oi11.md), [core-closure audit](research/qa/2026-12-19-core-closure-audit.md) and [D24–D32](plan/decisions.md).

**[▶ Play the browser demo](https://santolass06.github.io/guerra-colonial/)** · [Português](#português) · [Documentation](plan/CONTEXT.md) · [Credits & notices](THIRD-PARTY-NOTICES.md)

</div>

---

## The game

**Quinto Império — História de Semi-Ficção Portuguesa** puts you in the chair of the President of the Council in Lisbon, from the Santa Maria hijacking and the Baixa do Cassange revolt to the 25 April 1974 revolution, the PREC and the 1976 Constitution and elections. You govern as António de Oliveira Salazar and — in 1968 — as the successor your own record brings to power. Every quarter is played through newspaper briefings, illustrated scenes, petitions with delayed consequences, a war room with three theatres, operations planned down to funding, commanders and intelligence, and a detailed report of what your decisions did to the country, the empire and the people.

The game is historical fiction built on documented facts. Both sides of the war are authored seriously: the Portuguese state, its armed forces and institutions, and the liberation movements. Alternate history is deduced from what was actually debated in the period, and every deviation is flagged.

The game uses the **AO90 orthographic variant recommended for Portugal (PT-PT)**, with period spellings allowed in historical documents and direct quotations, plus an **English localisation** layer (per-item fallback notice where a secondary text is still Portuguese). The sourced policy is [D26](plan/decisions.md) and [research/sources/orthography-pt-pt.md](research/sources/orthography-pt-pt.md).

<br>

<div align="center">

![Guided mode — A História Original](docs/media/demo.gif)

*«Modo guiado · A História Original» — the documented history plays itself, without choices or deviations.*

[Download the demo video (MP4, 2.4 MB)](docs/media/demo.mp4)

</div>

---

## What is inside Livros I–VI

| | |
|---|---|
| **35 turns, 1961–1976** | Books I–VI: 24 quarterly turns (1961–68), six annual turns (1969–74) and five PREC periods (1974–76), each with its own newspaper briefing, decisions and report. |
| **91 authored scenes** | 81 scripted scenes (57 public/PREC + 24 private-life scenes) and 10 alternative events, played beat by beat with portraits, period documents, speeches and interiors. These 91 scenes have English coverage; theatre-phase narration has its own EN layer (14 operation profiles, scene blocks, maps, roles and report text) with per-item PT fallback and a visible notice. |
| **75 requests, 217 decisions** | Ministers, governors, officers, settlers, missionaries, students and fictional citizens write to the President; every answer costs money, buys time, or sends a delayed letter that returns quarters later. |
| **Teatro de Operações — 14 operations** | Every operation card has a full theatre profile: 28 phases, 70 outcome definitions, 6 schematic SVG maps, a plan panel (funding, commander, intelligence, cover story) and a five-grade verdict (`falha` → `excepcional`) with `[História alternativa]` flags. |
| **Guided mode «A História Original»** | A separate start-screen button with its own save: the documented historical path (audited by the History Desk) plays without choices or deviations, with read-only historical councils and the historical ending. |
| **Historical sentiments & alternative events** | Six currents in 1961–74 and six in the PREC drift with your decisions, appear on the briefing and can trigger alternative events — from «A causa do Rei» to «Os colonos levantados». |
| **The PREC & ten endings** | Five 1961–74 outcomes (`abril`, `acordo`, `democracia`, `punho`, `junta`) and five post-PREC endings — «A República dos Cravos», «A República Popular», «A Ordem Restaurada», «O País Dividido», «O Presidente-Soldado». Successors are chosen by alignment with your record. |
| **O Arquivo** | 93 codex entries on people, institutions, places and events, with auto-linked terms and **44 portrait definitions / 43 render-referenced**: 17 photo-backed definitions (16 rendered) with credits and 27 original SVG illustration-backed definitions (all rendered). Neto is the sole unwired definition and remains an explicit content choice (OI-09). |
| **English localisation** | Interface, 35 briefings, 75 requests (217 options + delayed letters), 10 endings, 4 successors, 14 operation cards, all 91 authored scene scripts, all 93 archive entries and the theatre-phase layer (profiles, scene blocks, maps, roles and report text). The personal epilogue remains PT-only with a visible fallback notice; per-item fallback is always announced. |
| **Accessibility** | Automated Playwright audit (0 failures / 11 checks: landmarks, headings, names, AA contrast, visible focus, skip link, modal focus trap, reduced motion, 200% text reflow), keyboard play, focusable sentiment explanations, ≥44 px touch targets on mobile, 132% text scale and 390×844@132% mobile support. |
| **Atmosphere & persistence** | Original procedural score and SFX in Web Audio (mute, music/effects volume, reduced sound), with scheduler catch-up protection, seeded noise, deterministic three-step SFX variation and reproducible offline loudness/true-peak measurements. These are objective engineering checks, not human listening or musical-taste approval. Tauri v2 desktop wrapper. **Three campaign save slots** plus a separate guided save, opened from the start-screen **Jogos guardados / Saved games** screen: automatic last-valid backup, corrupt-save quarantine (never deleted), backup recovery, future-version refusal without touching data, JSON export/import, versioned saves with sequential migrations. **War-room and PREC drafts** auto-save per slot/turn and restore on reload/Continuar; Guardar flushes the draft and leaving with unfinished decisions asks for confirmation; submitting or starting a new game clears it. |
| **Transparent treasury** | WarRoom and Briefing show the reserve bridge from the previous report (prior reserves → delayed letter consequences → scene decisions → other adjustments → current reserves), keep secret funds in a labelled separate block outside the total, and break the contingent down into existing troops / this-quarter reinforcement / total with 5k-step and send-cost previews. The D27 prototype links quarterly revenue to opening-turn Economy and offers next-quarter Companies/Population tax presets with explicit forecast timing. |
| **Visual V1/V2 — rail, strategic map & staff maps** | Persistent right rail on briefing, war-room and report screens (**Diário · Mapa · Situação**) on wide desktop, collapsing to a mobile map launcher and the existing Journal drawer. The interactive strategic map has four layers (**Estado · Guerrilha · Apoio · Decisões**), accurate Natural Earth 1:10m country outlines (Portugal, Angola with Cabinda, Guiné-Bissau with the Bijagós islands, Moçambique), honest theatre-wide bands with patterns, text labels and numbers, decision markers from 25 real flags plus operations and garrisons, a derived coercion warning, a 2×2 expanded map with legend and visible text alternative. Six Theatre of Operations maps redrawn as 1961 staff-map schematics (Natural Earth public-domain geometry for five, hand-authored Conacri inset), with **28 phase situation lines** and **56 documented callouts** with source references. |
| **Reading & controls** | Click any portrait or place photograph to enlarge it in a lightbox with credit and licence; toggle the **Diário de decisões** panel showing standings, past choices and their effects; the prototype WarRoom separates **Pedidos** from **Forças e operações**, collapses full letters behind **Ler carta**, and offers four coherent presets (**Equilibrado**, **Golpe rápido**, **Ocupação e controlo**, **Acção psicológica**) before optional **Ajustar finamente** sliders; pan and zoom the Theatre de Operações map 100–200% with drag, wheel, arrows and +/−/0, or open it enlarged with its responsive legend; repeat cues default to a compact current-operation summary with an optional full map and a global skip; newspaper briefings carry a visible period-opening note; callout sources use public dossier labels and credits are localised in English. |

### Screens

| | |
|---|---|
| ![Start screen — A História Original](docs/media/screenshots/01-start-guided.webp) **Start screen** — the campaign and the separate guided history | ![Newspaper briefing](docs/media/screenshots/02-briefing.webp) **Briefing** — period newspaper, lead, memo and historical currents |
| ![Scene with portrait](docs/media/screenshots/03-scene-portrait.webp) **Scenes** — beats, documents and speaking portraits | ![Operation plan panel](docs/media/screenshots/04-plan-panel.webp) **Teatro de Operações** — plan funding, commander, intelligence, forecast |
| ![Theatre verification](docs/media/screenshots/05-theatre-verify.webp) **Theatre map** — schematic SVG map, beats, verified progress and grade | ![Guided council](docs/media/screenshots/06-guided-council.webp) **Guided council** — read-only historical decisions |
| ![PREC council](docs/media/screenshots/07-prec-council.webp) **PREC** — political decisions of 1974–76 | ![Ending](docs/media/screenshots/08-ending.webp) **Endings** — the whole record decides where the country lands |
| ![Archive](docs/media/screenshots/09-archive.webp) **O Arquivo** — 93 cross-linked entries | ![Photograph with credit](docs/media/screenshots/10-archive-photo-credit.webp) **Historical photographs** — free licences, with credit and source links |
| ![Illustrated portrait](docs/media/screenshots/11-archive-illustration.webp) **Original illustrations** — fictional characters and figures without a free photo | |

---

## Play it

**In the browser (no install):** [santolass06.github.io/guerra-colonial](https://santolass06.github.io/guerra-colonial/) — built automatically from `master` by GitHub Actions and served from GitHub Pages.

**Local development** (Node 20+):

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # production web build in dist/
npm run preview    # serve dist/ at http://127.0.0.1:4173
```

**Checks and evidence:**

```bash
VITE_TELEMETRY=0 npm run check      # governed evidence gate: typecheck + ESLint 0 + Vitest + build + a11y + rights
npm run proof      # full Playwright playthrough: screenshots + proof/summary.json
npm test           # Vitest only (68 suites, 687 tests on the cycle-9 candidate)
npm run balance:report  # regenerate the dated 300-run + guided balance artifacts
npm run balance:check   # recalculate and require exact artifact equality
npm run performance:smoke # measure the existing production dist on ephemeral port 0
npm run audio:objective       # deterministic offline audio measurements
npm run visual-rights:generate  # rebuild the generated rights-register mirror
npm run visual-rights:check     # validate inventory, rights semantics and mirror (25 Python tests + 37 checks)
npm run platform:firefox       # reusable headless Firefox BiDi smoke against the existing dist
npm run platform:tauri         # visible Linux/Hyprland Tauri debug smoke with raw SQLite evidence
npm run desktop:build   # Tauri v2 desktop bundle (Rust toolchain required)
```

The Playwright proof plays the campaign turn by turn in the browser — 35 turns, 82 scenes (81 scripted + 1 alternative event on this run), 14 operations, PREC, epilogue, guided mode, language switch, modals, save recovery (corrupt quarantine, backup fallback, future-version refusal), the three-slot Saved games screen (load, delete, switch), autosave reload, photo lightbox, toggleable journal, rail tabs (Diário · Mapa · Situação), strategic-map layer switching and expanded map with text alternative, theatre map drag/wheel/keyboard cameras, stable root-space annotations/insets, current-phase callouts/legend, repeat-operation summaries/global skip, guided optional-map focus, truthful exposure forecasts and identity-based cue advancement, presets/two-step War Room/collapsed letters/fine-tune sliders and mobile 390×844 at 132% and 200%. It fails on console errors, horizontal overflow, Archive shrink/collision/internal-clipping guards, split legend words, mobile map close-button clipping, offscreen annotation claims, wrong-operation capture names, identical Spínola entry/lightbox evidence, unstable capture coordinates and visible broken images. The latest run (**375 capture events, 82 scenes, 35 turns, 1 natural alternative event, 0 errors, 0 overflow**) is recorded in [`proof/summary.json`](proof/summary.json), with screenshots in [`proof/`](proof/) and measurements in the [cycle-9 report](research/qa/2026-12-23-core-closure-cycle-9.md). The root directory has **388 PNGs = 369 fresh files + 19 enumerated older files**; six extra events are explicitly named as three filenames captured three times each. `proof/platform/` is separate: **58 files = 10 PNGs + 8 AT-SPI trees + 40 raw Tauri evidence files**, not additional governing-proof capture events. Cycle-6 repeatability evidence on identical code had identical 257 non-capture logs, **291 byte-identical / 82 changed PNGs** and two coordinate-log differences; universal pixel stability is not claimed. Targeted scroll restoration and visible-image waits are verified, while the fullPage epilogue explicitly does not await below-fold images. The complete artifact enumeration, repeatability comparison and remaining hygiene/CI limits are in cycles 6, 8 and 9.

Current simulation and local performance evidence is generated separately: [`research/qa/2026-12-23-balance.md`](research/qa/2026-12-23-balance.md) records **300 deterministic runs / 7 ending families / 0 invariant failures**, guided `democracia1976`, sampler cohorts and negative-reserve/crisis/bankruptcy paths; exact fresh recalculation passes and the JSON SHA-256 is `2f7c27e79d47ce27686d3ab5ebdcd2b184f7b1281c7f32e9ee24610d173fb05b`. [`research/qa/2026-12-23-performance-smoke.json`](research/qa/2026-12-23-performance-smoke.json) records cold starts **251.27/235.43/252.86 ms**, settings **65.29/8.78/10.32/6.43/7.49 ms**, start → prologue **14.19 ms**, **0 console/page errors** and hashed dist assets; artifact SHA-256 `8a7dfe9dfa59874b45ad5205a87b9e0be33575e67921c65dcd9d22d0524540f4`. Objective audio renders **12 cues / 9 SFX / 3 stings** with deterministic/finite/variation gates green. These artifacts do not establish fiscal taste, loudness-target compliance, human listening, target-hardware 60 fps or universal platform performance.

**Quality & planning docs:** [`HANDOFF.md`](HANDOFF.md) · [`plan/quality-bar.md`](plan/quality-bar.md) · [`plan/verification-plan-2026-12-17.md`](plan/verification-plan-2026-12-17.md) · [`research/qa/`](research/qa/) (independent Game Tester Parts I–IV and exhaustive hypothesis testing) · [`research/ux/`](research/ux/) (UX & accessibility review) · [`research/history/`](research/history/) (dossiers and verification passes).

---

## Under the hood

- **Engine:** deterministic, DOM-free TypeScript simulation (`src/sim/`) — 35-turn state machine, statistical three-theatre war model, historical sentiments layer, theatre operations scoring and seeded exposure rolls, PREC resolution, versioned save envelopes, migration chain, slot/backup/quarantine persistence (see [`plan/save-versioning.md`](plan/save-versioning.md)), pure strategic-map layers (`strategicMap.ts`) and journal builder (`journal.ts`).
- **Content:** authored Portuguese data modules (`src/content/era1961/`, `src/content/era1974/`, `src/content/era1961/theatre/`) plus the English layer (`en.ts`, `enCodex.ts`) and the audited guided policy (`guided.ts`).
- **UI:** React 19 + Vite, hand-written CSS in the game's paper-and-ink palette, dense right rail, interactive strategic map, original SVG illustration and staff-map styling, playable fonts (Barlow Condensed, EB Garamond, Playfair Display, Special Elite). Theatre map geometry uses public-domain Natural Earth 1:10m data (credited in-app and in `THIRD-PARTY-NOTICES.md`) with a nested geographic camera and root-space annotations/insets.
- **Desktop:** Tauri v2 wrapper in `src-tauri/`.

```text
src/sim/         deterministic engine, sentiments, theatre, persistence
src/content/    era1961 + era1974 narrative, guided policy, theatre profiles, EN layer
src/ui/          screens, modals, maps, portraits, guided council
src/audio/       procedural Web Audio score and effects
src-tauri/       Tauri v2 desktop shell
scripts/         proof.mjs, proof-capture.mjs, a11y-audit.mjs, performance-smoke.mjs, QA harnesses
tests/           Vitest (68 suites, 687 tests)
plan/            context, playbook, decisions, designs, verification, release docs
research/        history dossiers, QA reports, UX review, sources, media manifests
proof/           Playwright screenshots and summary.json
docs/media/      README hero art, demo video/GIF and screenshots
```

---

## Media, credits and historical stance

- **Free-first media policy (D16):** no paid RTP licence and no RTP media embeds. RTP pages appear only as credited outbound links. Freely licensed material — public domain, CC0, CC BY, CC BY-SA — is used with author, licence and source credit; 17 current historical JPEGs carry their credits in the Archive and in the Credits modal. The RTP-described Spínola JPEG was removed under D25, not cleared.
- **Original illustrations:** fictional characters and historical figures without a free photograph receive original SVG illustrations made for this project (no photographer credit). There are 27 illustration-backed definitions and 17 photo-backed definitions; 43 of 44 definitions are render-referenced, with neto the sole unwired choice (OI-09).
- **Rights and notices:** see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md), [`research/sources/visual-rights-register.md`](research/sources/visual-rights-register.md) and [`research/sources/2026-12-17-credits-final.md`](research/sources/2026-12-17-credits-final.md). Provenance, recorded licences and rights clearance are separate; zero assets are currently marked rights-cleared. Revision 6 resolves only OI-11 for process/gate scope at `eb271f445a4f02f11ea9064b02555cc4332894a7`; five older process closures retain `8fad925b8e69eec1c53e4073f623544910e3a308`. Sixteen items remain open and 7 are resolved; OI-10 and external source/rights items stay open. Original content © André Santos; a project licence/EULA is still a CEO decision.
- **Historical fiction, not endorsement:** facts, numbers, names and documented words are researched and cited in [`research/history/`](research/history/); dialogues and private-life scenes are fiction built on documented facts, and every alternate-history outcome is flagged in play. Playing the government or a movement is not an endorsement of its actions.

## Roadmap

- **Now — close the Lisbon core (D24–D32):** cycles 1–9 implemented the decision surfaces, theatre pacing, interactive maps, reading flow, fiscal model, objective audio, visual-rights semantics, proof/telemetry trust, reproducible balance evidence, EN theatre remediation and reusable Firefox/Tauri drivers. The R6 candidate closes only OI-11 for process/gate scope, with green candidate check/proof/platform evidence and independent technical/complete reviews through turn 3 and staged-commit review turn 4 SHIP; the post-verdict final gate passed and this docs follow-up awaits its own gate/review. Next technical work is the written OI-10 scope decision, 19 older PNG reconciliation/run-scoped guards, then isolated full-proof CI. Fiscal tuning, human audio evaluation, target-hardware/manual platform checks or explicit CEO-accepted exclusions, external rights evidence, CEO playtest/taste and interaction targets and CC-1 acceptance remain open. No push is authorised.
- **Next — CEO evaluation and the remaining CC-1 gates, then the three remaining Perspectivas (D18):** **Governor of a theatre** (Angola, Guiné, Moçambique), **Officer on the ground**, and **Liberation movement leadership** — including the **rebel officer** perspective inside the liberation movement. Further Perspectivas are expansions, not core. Design dossier: [`plan/seats-expansion.md`](plan/seats-expansion.md).
- **Then — earlier eras (D17):** backwards to the 1908 regicide — **1936–45 Estado Novo & Second World War**, then **1910–26 First Republic with the 1908 regicide as opening**. Era expansions are titled `«Quinto Império: <span>»` (D19).
- **Then — post-25 April expansions:** **1976–86 «A Democracia Conquistada»** as the first extraordinary expansion; later decades only as discrete anthology scenarios.

## Português

**Quinto Império — História de Semi-Ficção Portuguesa** é um jogo de estratégia narrativa sobre a Guerra Colonial (1961–1974) e o PREC (1974–1976), em português na variante do Acordo Ortográfico de 1990 recomendada em Portugal, com grafia de época apenas em documentos e citações históricas, e com camada inglesa. A campanha **Livros I–VI · 1961–1976** joga-se em Lisboa, na pele de Salazar e do seu sucessor, ao longo de 35 turnos: jornais, cenas ilustradas, 75 pedidos com cartas diferidas, três teatros de guerra, **14 operações** com plano e mapa próprios, correntes históricas, acontecimentos alternativos, o PREC e dez finais. O **modo guiado «A História Original»** percorre a História documentada sem escolhas nem desvios. Joga já no browser: [santolass06.github.io/guerra-colonial](https://santolass06.github.io/guerra-colonial/).

---

<div align="center">

*Quinto Império · História de Semi-Ficção Portuguesa · Livros I–VI · 1961–1976 — um jogo de estratégia narrativa feito com células de História, Redacção, Design, Arte, Engenharia, Localização, Som e QA — sob a direcção do CEO André Santos.*

[![Hero EN](docs/media/hero-en.png)](docs/media/hero-en.png)

</div>
