<div align="center">

![Quinto Império — História de Semi-Ficção Portuguesa · Livros I–VI · 1961–1976](docs/media/hero.png)

# Quinto Império

**História de Semi-Ficção Portuguesa** · **Livros I–VI · 1961–1976** — a text-first narrative strategy game about the Portuguese Colonial War and the PREC.

[![CI](https://github.com/Santolass06/guerra-colonial/actions/workflows/ci.yml/badge.svg)](https://github.com/Santolass06/guerra-colonial/actions/workflows/ci.yml)
[![Playable demo](https://img.shields.io/badge/%E2%96%B6%20demo-play%20in%20browser-243b31)](https://santolass06.github.io/guerra-colonial/)
![Tests](https://img.shields.io/badge/tests-852%20discovered%20%C2%B7%2078%20suites-3f6a4a)
![Languages](https://img.shields.io/badge/PT--PT%20AO90%20%C2%B7%20EN-bilingual-8a6d2f)
![Desktop](https://img.shields.io/badge/desktop-Tauri%20v2-4b3a2a)

> **Current core status (2026-12-24):** the Lisbon campaign is feature-complete but not closure-signed. The D36 candidate on `core-closure-prototype` contains the D34 documentation/pin follow-up, D35 direct theatre-map navigation and D36 joint visual placement; pre-existing audio/ambience and private-epilogue WIP is excluded and preserved. The isolated diagnostic candidate passed **78 suites/852 tests**, ESLint zero warnings, build, a11y **0/11**, **43 Python tests**, rights zero failures and proof `run-yAQGje` with **379 shots/82 scenes/1 alternative/0 errors/0 overflow**, including zero measured Cacheu/Tete label occlusion at 100–200% and expanded 100%. The final exact-tree gate follows the documentation/pin edits and is identified in the commit message. The CEO authorised a push to `master` after documentation and gates; this is not CC-1 closure, clean-pin evidence or proof-root publication. The published root remains **388 PNGs + 58 platform files**, unchanged. Register revision 6 remains **16 open / 7 resolved / zero rights-cleared**; OI-10, external rights, CEO playtest/taste/interaction/fiscal tuning, human audio/target compliance, manual/target-platform checks or accepted exclusions, hosted Actions and CC-1 remain open. See the [placement evidence](research/qa/2026-12-24-theatre-map-placement.md), [proof-hygiene evidence](research/qa/2026-12-24-proof-artifact-hygiene.md), [core-closure audit](research/qa/2026-12-19-core-closure-audit.md) and [D24–D36](plan/decisions.md).
>
> **Pre-checkpoint core status (dated pre-proof snapshot; superseded by the current status above):** the Lisbon campaign is feature-complete but not closure-signed. HEAD `015cc27b99471015736be08cdd44fe0e827211b5` is local on `core-closure-prototype`; the uncommitted candidate adds run-scoped proof staging, separately gated atomic publication and isolated full-proof CI. An earlier candidate check before final documentation edits passed **77 suites / 834 tests**, ESLint at zero warnings, build, a11y **0/11**, **43 Python tests** and visual-rights validation with zero failures; the exact-final-tree gate must pass before commit. Diagnostic staged run `run-jMhDv8` exited 0 with **377 unique captures / 82 scenes / 35 turns / 1 alternative / 0 errors / 0 overflow**; both independent artifact reviews are SHIP **for diagnostic evidence only**. The published root remains **388 PNGs + 58 platform files**, with no deletion, publication or push. A clean pinned proof and separate publication review remain mandatory. Register revision 6 is **16 open / 7 resolved / zero rights-cleared**; OI-10 needs a written CEO delete/preserve decision and all external source/rights items remain open. CEO playtest/taste and interaction targets, fiscal tuning, human audio listening/target compliance, manual/target-platform checks or explicit accepted exclusions, and CC-1 acceptance also remain open. See the [proof-hygiene evidence](research/qa/2026-12-24-proof-artifact-hygiene.md), [R6 evidence](research/qa/2026-12-24-core-closure-r6-oi11.md), [core-closure audit](research/qa/2026-12-19-core-closure-audit.md) and [D24–D33](plan/decisions.md).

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
| **Visual V1/V2 — rail, strategic map & staff maps** | Persistent right rail on briefing, war-room and report screens (**Diário · Mapa · Situação**) on wide desktop, collapsing to a mobile map launcher and the existing Journal drawer. The interactive strategic map has four layers (**Estado · Guerrilha · Apoio · Decisões**), accurate Natural Earth 1:10m country outlines (Portugal, Angola with Cabinda, Guiné-Bissau with the Bijagós islands, Moçambique), honest theatre-wide bands with patterns, text labels and numbers, decision markers from 25 real flags plus operations and garrisons, a derived coercion warning, a 2×2 expanded map with legend and visible text alternative. Six Theatre of Operations maps redrawn as 1961 staff-map schematics (Natural Earth public-domain geometry for five, hand-authored Conacri inset), with **28 phase situation lines** and **56 documented callouts** with source references. Joint label/furniture placement and targeted browser assertions address the reported Cacheu/Tete occlusions at 100–200% and expanded 100%. |
| **Reading & controls** | Click any portrait or place photograph to enlarge it in a lightbox with credit and licence; toggle the **Diário de decisões** panel showing standings, past choices and their effects; the prototype WarRoom separates **Pedidos** from **Forças e operações**, collapses full letters behind **Ler carta**, and offers four coherent presets (**Equilibrado**, **Golpe rápido**, **Ocupação e controlo**, **Acção psicológica**) before optional **Ajustar finamente** sliders; pan and zoom the Theatre de Operações map 100–200% with drag, wheel, arrows and +/−/0, click points or routes directly for details and sources (nearest target within 22 px, points prioritised near routes) with an equivalent keyboard/screen-reader button list, or open the map enlarged with its responsive legend; repeat cues default to a compact current-operation summary with an optional full map and a global skip; newspaper briefings carry a visible period-opening note; callout sources use public dossier labels and credits are localised in English. |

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
npm run proof      # full Playwright playthrough on port 0 into ignored proof/tmp/run-*; published root untouched
npm run proof:publish -- proof/tmp/run-<id>  # only after separate clean-pin publication approval
npm run proof:publish -- --verify            # require pinned provenance; allow only derived publisher outputs as dirty
npm test           # Vitest only (78 suites / 852 tests in the D36 candidate)
npm run balance:report  # regenerate the dated 300-run + guided balance artifacts
npm run balance:check   # recalculate and require exact artifact equality
npm run performance:smoke # measure the existing production dist on ephemeral port 0
npm run audio:objective       # deterministic offline audio measurements
npm run visual-rights:generate  # rebuild the generated rights-register mirror
npm run visual-rights:check     # validate inventory, rights semantics and mirror (43 Python tests + register validation)
npm run platform:firefox       # reusable headless Firefox BiDi smoke against the existing dist
npm run platform:tauri         # visible Linux/Hyprland Tauri debug smoke with raw SQLite evidence
npm run desktop:build   # Tauri v2 desktop bundle (Rust toolchain required)
```

The Playwright proof plays the campaign turn by turn in the browser — 35 turns, 82 scenes (81 scripted + 1 alternative event on this run), 14 operations, PREC, epilogue, guided mode, language switch, modals, save recovery (corrupt quarantine, backup fallback, future-version refusal), the three-slot Saved games screen (load, delete, switch), autosave reload, photo lightbox, toggleable journal, rail tabs (Diário · Mapa · Situação), strategic-map layer switching and expanded map with text alternative, theatre map drag/wheel/keyboard cameras, stable root-space annotations/insets, current-phase callouts/legend, repeat-operation summaries/global skip, guided optional-map focus, truthful exposure forecasts and identity-based cue advancement, presets/two-step War Room/collapsed letters/fine-tune sliders and mobile 390×844 at 132% and 200%. It fails on console errors, horizontal overflow, Archive shrink/collision/internal-clipping guards, split legend words, mobile map close-button clipping, offscreen annotation claims, wrong-operation capture names, identical Spínola entry/lightbox evidence, unstable capture coordinates and visible broken images. The published root still records the previous R6 run (**375 capture events, 82 scenes, 35 turns, 1 natural alternative event, 0 errors, 0 overflow**) in [`proof/summary.json`](proof/summary.json), with **388 PNGs = 369 fresh files + 19 enumerated older files**. `proof/platform/` is separate: **58 files = 10 PNGs + 8 AT-SPI trees + 40 raw Tauri evidence files**. The pre-checkpoint dirty diagnostic run `proof/tmp/run-P8tCoS` has **377 unique captures / 82 scenes / 35 turns / 1 alternative / 0 errors / 0 overflow** and independent dirty-evidence SHIP reviews; it is not evidence for the current documentation follow-up, publication or CC-1 and has not changed the published root. The intended later transition is **388 − 17 approved removals + 6 additions = 377**, only after a clean pinned proof and separate publication approval. Proof now uses port 0, an immutable run-local dist snapshot, ignored run-scoped staging, deep PNG validation and a manifest/summary/status hash chain. The added CI workflow is designed to validate the exact staged run and pinned provenance, then upload it without publishing; hosted execution and clean-pin validation are pending. Cycle-6 repeatability evidence had identical 257 non-capture logs but **291 byte-identical / 82 changed PNGs**; universal pixel stability is not claimed. Targeted scroll restoration and visible-image waits are verified, while fullPage below-fold images are explicitly not awaited. Full enumeration, review history and limits: [proof-artifact hygiene](research/qa/2026-12-24-proof-artifact-hygiene.md).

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
scripts/         proof.mjs, proof-capture.mjs, proof staging/evidence/publication helpers, a11y-audit.mjs, performance-smoke.mjs, QA harnesses
tests/           Vitest (78 suites / 852 tests discovered)
plan/            context, playbook, decisions, designs, verification, release docs
research/        history dossiers, QA reports, UX review, sources, media manifests
proof/           published screenshots and summary.json; ignored proof/tmp/ holds run-scoped staging
docs/media/      README hero art, demo video/GIF and screenshots
```

---

## Media, credits and historical stance

- **Free-first media policy (D16):** no paid RTP licence and no RTP media embeds. RTP pages appear only as credited outbound links. Freely licensed material — public domain, CC0, CC BY, CC BY-SA — is used with author, licence and source credit; 17 current historical JPEGs carry their credits in the Archive and in the Credits modal. The RTP-described Spínola JPEG was removed under D25, not cleared.
- **Original illustrations:** fictional characters and historical figures without a free photograph receive original SVG illustrations made for this project (no photographer credit). There are 27 illustration-backed definitions and 17 photo-backed definitions; 43 of 44 definitions are render-referenced, with neto the sole unwired choice (OI-09).
- **Rights and notices:** see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md), [`research/sources/visual-rights-register.md`](research/sources/visual-rights-register.md) and [`research/sources/2026-12-17-credits-final.md`](research/sources/2026-12-17-credits-final.md). Provenance, recorded licences and rights clearance are separate; zero assets are currently marked rights-cleared. Revision 6 resolves only OI-11 for process/gate scope at `eb271f445a4f02f11ea9064b02555cc4332894a7`; five older process closures retain `8fad925b8e69eec1c53e4073f623544910e3a308`. Sixteen items remain open and 7 are resolved; OI-10 and external source/rights items stay open. Original content © André Santos; a project licence/EULA is still a CEO decision.
- **Historical fiction, not endorsement:** facts, numbers, names and documented words are researched and cited in [`research/history/`](research/history/); dialogues and private-life scenes are fiction built on documented facts, and every alternate-history outcome is flagged in play. Playing the government or a movement is not an endorsement of its actions.

## Roadmap

- **Now — close the Lisbon core (D24–D36):** the combined candidate adds direct map navigation, accessible point/route inspection and joint visual label/furniture placement, with the D34 documentation/pin follow-up and without the unrelated audio/epilogue WIP. Diagnostic evidence is **78 suites/852 tests** and `run-yAQGje` (**379 shots/82 scenes/1 alternative/0 errors/0 overflow**); the final exact-tree gate is identified in the commit message. The CEO authorised a push to `master` after documentation and gates, but clean-pin proof, hosted Actions, external rights, fiscal/interaction tuning, human audio/target compliance, CEO playtest/taste, manual/target-platform checks or accepted exclusions, publication and formal CC-1 remain open. Evidence: `research/qa/2026-12-24-theatre-map-placement.md`.
- **Pre-checkpoint roadmap (dated pre-proof snapshot; superseded by the current roadmap above):** cycles 1–9 implemented the decision surfaces, theatre pacing, interactive maps, reading flow, fiscal model, objective audio, visual-rights semantics, proof/telemetry trust, reproducible balance evidence, EN theatre remediation and reusable Firefox/Tauri drivers. R6 closes only OI-11 for process/gate scope. The current uncommitted candidate adds run-scoped proof evidence, atomic separately gated publication and isolated full-proof CI; an earlier **77 suites / 834 tests** candidate gate is green, the exact-final-tree gate precedes commit and diagnostic run `run-jMhDv8` has independent diagnostic SHIP reviews. Latest remediation has focused **38/38** tests and scoped code/freeze/document-guard **SHIP** verdicts; later duplicate and Markdown-equivalent heading replays led to SHA-256 pins of both entire publishing documents. Technical turn 21 and plan turn 26 authorised starting only the exact-final-tree gate. Next: exact-final-tree check + pre-commit proof by explicit run ID, reviewed local commit, separate fresh-clean-worktree check/proof legs using the CI wiring, independent staged review, then a separate publication review. The written OI-10 delete/preserve decision, fiscal tuning, human audio evaluation/target compliance, target-hardware/manual platform checks or explicit CEO-accepted exclusions, external rights evidence, CEO playtest/taste and interaction targets and CC-1 acceptance remain open. No push is authorised.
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
