# QA & Playtest Audit — Vertical Slice "1961 · O Ano Horrível — Livro I (1961–1962)"

- **Date:** 2026-12-16
- **Auditor:** QA & Playtest lead (independent subagent)
- **Target:** `guerra-colonial` v0.1 vertical slice (React 19 + TypeScript + Vite, headless sim core)
- **Audited snapshot:** source last modified 2026-12-16 17:22:17 WET; `dist/` built 17:22:38 WET (`dist/assets/index-DC8ItmT4.js` 354,170 B, `dist/assets/index-EDGWtwjP.css` 50,419 B). Hashes of every audited file: `proof/tmp/audited-snapshot-sha256.txt`. Final hash check at 17:37 confirmed source and `dist` unchanged from this snapshot.
- **Concurrent-edit note:** the workspace was being edited by another session while this audit ran (procedural audio layer added ~17:14; history/writing/typography corrections applied 17:00–17:22 and rebuilt 17:22:38). Every finding below was re-verified against the snapshot above. Issues observed in earlier builds and confirmed fixed before the snapshot are listed in §8 and are **not** counted in the verdict.
- **Verdict:** **FAIL for gate G2 "near-final quality in every layer"** — 1 P0, 9 P1 clusters, 10 P2 clusters. The core loop is functionally sound, fast, deterministic and pleasant on desktop, and a keyboard-only user can complete the whole slice; but there are release-blocking defects in save robustness, modal/settings accessibility, focus/announcement handling, destructive-action safety, mobile + 132% text-scale layout, and content/effect consistency.
- **Normal-flow console errors:** 0 (all runs, including full keyboard playthrough, 96-combination layout matrix, all 4 epilogues, audio mute/unmute). Errors occur only on corrupt saves (P0-1).

---

## 1. Executive summary — pass/fail against the quality bar

| Quality-bar layer / requirement | Result | Evidence summary |
|---|---|---|
| **Functional** — rules, saves, endings work | **FAIL (1 P0)** | `npm test`: **17/17 pass** (3 files: sim 10, balance 3, audio-policy 4). 1,500-run random engine fuzz: 0 errors; 4 endings reached (`golpe` 72, `abertura` 479, `punho` 89, `guerra` 860); reserves estimate = actual in **0 mismatches**; deficit warning iff reserves < 0 (370 deficit runs); JSON save/load round-trip; reload mid-outcome resumes same choice; all 4 epilogues render. **But** structurally corrupt/legacy saves crash the app to a blank page with no recovery (**P0-1**). |
| **Technical / performance** — response budget, 60 fps intent, no console errors, measured | **PASS (with P2 payload note)** | UI action→visible change: 23.5 ms (start→prologue), 24.7 ms (prologue→scene), 38.3 ms (choice→outcome) — all < 100 ms. Cold local preview: DCL 16 ms, load 17 ms, first paint 36 ms. Cumulative layout shift across start→prologue→scene→choice→continue: **0.0001**. Reduced motion: 1e-06 s both via OS `prefers-reduced-motion` and Settings toggle. Zero console errors in normal flows. Bundle: JS 354 KB (111 KB gzip), CSS 50 KB (9 KB gzip), but **88 font files = 1.82 MB of the 2.23 MB dist** and 10 font requests on first load (P2-10). 60 fps not instrumented on real GPU hardware (noted as not measured). |
| **Experience** — clear, fair, fluid, fun; PXI readiness | **PARTIAL / FAIL at G2** | Core loop is legible (briefing → scenes → war room → report → epilogue) and trade-offs are real; visual identity is coherent. Blockers to "near-final": destructive actions wipe saves with no confirm (**P1-4**); double-clicking "Avançar para …" skips the next quarter's briefing and lands in a scene (**P1-5**); doctrine/warning texts promise effects the model does not implement (**P1-9**); epilogue states invented troop numbers (**P1-8**); "As suas decisões" omits every war-room order; no "story so far" / re-read log. Formal PXI scorecard with external testers not run (out of scope for this audit). |
| **Accessibility** (GAG, WCAG 2.1 AA, quality-bar §6) | **FAIL** | **Passes:** full keyboard-only playthrough completed (start → prologue → 14 scenes → 6 war rooms → reports → epilogue; Archive and Settings reachable with Tab/Enter/Space); every control is a real `<button>`/`<input>`; headings h1→h4 hierarchical; one `<main>` landmark; decorative seal SVG `aria-hidden`; no timed decisions; colour is not the sole carrier of values; text scale 90–132% works on 95/96 screen combos; reduce-motion works; Settings values sanitised. **Fails:** dialogs are not modal for keyboard/AT — focus stays behind and background CTAs are tabbable/activatable (**P1-1**); all 3 Settings switches have no accessible name (**P1-2**); no Settings access from Start screen (**P1-2**); focus indicator contrast 2.29–2.91:1 on light surfaces (< 3:1) and every phase transition drops focus to `<body>` with no live-region announcement or title change (**P1-3**); warroom horizontal overflow at 390 px @132% and sticky topbar occupying 20–33% of viewport, covering focused controls on mobile Shift+Tab (**P1-6**); secondary text `#7b6f5e` 4.32–4.40:1 and topbar chip-sub 3.89:1 fail 4.5:1; topbar meter chips are non-focusable generic `div`s with ignored `aria-label` on wrapper and title-only tooltips (P2-2); micro-text 8.3–9.3 px; tap targets 16–42 px high vs 44 px target (P2-1); missing sans-serif/dyslexia options, "story so far"/re-read log, colour-blind preview, difficulty settings, externalised string IDs. |
| **Content** — rigour, consistency, PT-PT | **FAIL (latest snapshot)** | Fiction flags in codex and "Nota sobre fontes e ficção" present; the 17:22 history pass fixed several earlier contradictions (see §8). Remaining player-visible contradictions: `perdoa` outcome contradicts itself in one paragraph and contradicts the turn-1 briefing (**P1-7a**); turn 4 plays 21 August scene before July scene (**P1-7b**); forced-crops ban already in 1961 yet 'travar' says "As culturas obrigatórias continuam" and 'apoiar' promises "garantir o fim" (**P1-7c**); decree "cria" vs "fica por assinar" (**P1-7d**); students scene continuity (**P1-7e**); epilogue hardcoded troop numbers (**P1-8**); doctrine/warning vs model (**P1-9**); "a Moçambique" grammar in 2 places (**P2-9**); per-claim source IDs absent; 22/44 scene flags never read (P2-7). |
| **Presentation** — one coherent world, motion, responsive | **PARTIAL** | Desktop 1440×900 / 1280×720 / 1024×768 is visually coherent, no overflow, clean hierarchy. Mobile 390×844 at 100% has no overflow but the sticky topbar is 216 px (26% of the screen); at 132% it is 282 px (33%). 1280×720@132% topbar 147 px (20%), 1024×768@132% 168 px (22%). Archive entry pane shows 225 px of 1,256 px text at 390@132%. Motion: fadeUp 0.4–0.8 s; reduced-motion honoured. Fonts add 1.82 MB payload. |

**Gate recommendation:** do not sign G2 until P0-1 and P1-1…P1-9 are fixed and the regression checks in §9 pass. No P0-level simulation or progression bug exists — the simulation core is in good shape.

---

## 2. How this was verified (reproduction kit)

All temporary scripts and raw results are under `proof/tmp/` (nothing under `src/` was modified):

| Artifact | What it proves |
|---|---|
| `engine-audit.ts` / `engine-audit.json` | 1,500 random playthroughs (random choices + valid random orders, 7 seeds): no crash, 4 endings, reserve estimate identity, deficit invariants, JSON round-trip, codex count, zero-delta effects, ending samples. |
| `make-states.ts` / `states.json` | Deterministic save states for every phase used to seed browser checks. |
| `audit-keyboard.mjs` / `keyboard-audit.json` | Full keyboard-only playthrough; focus/outline tracking; modal tab traces; Escape; switch names; restart/start confirmations; double-click/rapid activation; corrupt saves; corrupt settings; reload; deficit path. |
| `audit-followup.mjs` / `followup-audit.json` | Corrupt-save "Continuar" crash matrix; double-click transitions; content probes; ARIA snapshots and per-screen semantics. |
| `audit-content.mjs` / `content-audit.json` | Latest-snapshot reproduction of every content contradiction and all 4 epilogues (with dynamic paragraphs). |
| `audit-layout.mjs` / `layout-audit.json` | 4 viewports × 8 screens × 3 text scales (96 combos): overflow, topbar height/wrap, chip overflow, tap targets, sticky-topbar focus coverage, contrast maths, font sizes, bundle/network/latency/CLS/animation metrics. |
| `audit-settings-modal.mjs`, `audit-extras.mjs`, `spot-layout.mjs`, `settings-modal-audit.json`, `extras-audit.json` | Settings & Archive modal metrics at 4 viewports × 2 scales; focus outlines per control; epilogue scroll focus; 17:22-build spot re-check of overflow/topbar heights. |
| `aria-*.txt` | Full accessibility-tree snapshots of start, prologue, scene, briefing, warroom, report, epilogue, archive, settings. |
| `audited-snapshot-sha256.txt` | Exact hashes of the audited snapshot (verified unchanged at end of audit). |

Useful commands:
- Tests/typecheck/lint on snapshot: `npm test` → 17/17 pass; `npx tsc --noEmit` clean; `npx eslint . --max-warnings 0` clean. `npm run build` succeeded earlier in the session; `dist/` at 17:22:38 matches the snapshot source.
- Preview used for browser checks: port **4180** (own server, killed after audit).

---

## 3. P0 — must fix before any sign-off

### P0-1 — Structurally corrupt or legacy save crashes the whole app to a blank page, with no recovery

- **Where:** `src/App.tsx:40-50` (`loadSave` only checks `parsed.version === STATE_VERSION` and `parsed.phase !== 'start'`), `src/App.tsx:217-220` (`state.reports.length` read for every phase), `src/App.tsx:70` (no error boundary).
- **Reproduction:**
  1. In DevTools on the start page: `localStorage.setItem('guerra-colonial-save-v1', '{"version":1,"phase":"report","reports":[],"turn":0}')` and reload.
  2. Start screen shows **Continuar** (the invalid save was accepted). Click Continuar.
  3. The page turns completely blank: `#root` has **0 children**, `pageerror: Cannot read properties of undefined (reading 'exercito')`. Nothing is clickable; the only recovery is clearing site data manually.
- **Evidence matrix (all accepted by `loadSave`, all then fail on Continue):**

| Save payload | Result after Continuar | Error |
|---|---|---|
| `{"version":1,"phase":"scene"}` | blank page (`#root` empty) | `Cannot read properties of undefined (reading 'length')` |
| `{"version":1,"phase":"report","reports":[],"turn":0}` | blank page | `Cannot read properties of undefined (reading 'exercito')` |
| `{"version":1,"phase":"warroom","turn":99}` | blank page | `... reading 'length'` |
| `{"version":1,"phase":"banana","turn":0}` | blank page (would also dead-end: no screen matches) | `... reading 'length'` |
| `{...briefing_t0, "theatres":null}` | blank page | `... reading 'angola'` |
| `{...briefing_t0, "reports":null}` | blank page | `... reading 'length'` |
| `{...scene_t0, "sceneQueue":["nope"]}` | TopBar only, no `<main>`, no controls (dead end) | none |
| `{...briefing_t0, "meters":{}}` | renders, but all meters/risk show `NaN` | none |
| `{...epilogue, "meters":{}}` | renders with `NaN` meters (`width: NaN%`) | none |

- **What already passes:** invalid JSON syntax, `null`, `[]`, `{}`, `version: 2` are rejected and the Start screen behaves normally. Corrupt *settings* are now sanitised (`fontScale:'abc'` → 100%; `reduceMotion:'yes'` → false; `fontScale:99` → clamped 1.34).
- **Impact:** any write from an older schema with the same `version`, a third-party script, manual edit, or future field rename produces an unrecoverable white screen — the player cannot even start a new game. Version is only bumped manually, so schema drift is a realistic future failure.
- **Suggested fix:** (1) write a real `isValidSave(x): x is GameState` guard in `src/sim` validating every field/type/enum (`phase` whitelist, `turn` range -1…5, arrays, `meters` keys finite 0–100, `theatres` keys, `reports` array, `history` array) and treat `sceneQueue`/`reports` consistency (or accept and normalise via engine helper); if invalid, remove/archive the bad key and return `null`. (2) Wrap `<App/>` in an error boundary that offers "Recomeçar" and clears the corrupt save. (3) Unit-test `loadSave` with the payloads above; add a Playwright check that seeding each payload never yields an empty `#root`.

---

## 4. P1 — high priority (fix before G2 / CEO hands-on)

### P1-1 — Archive and Settings dialogs are not modal for keyboard or assistive tech (focus stays behind, background controls remain operable, no focus return, broken tab semantics)

- **Where:** `src/App.tsx:170-228` (overlays), `src/App.tsx:230, 344` (`role="dialog" aria-modal="true"` backdrops), `src/ui/Archive.tsx:21-50, 65-79`.
- **Reproduction & evidence:**
  1. Seed a briefing, press Tab to **Arquivo**, Enter (or click). `document.activeElement` is still the `ARQUIVO` trigger **behind** the backdrop (`inModal:false`).
  2. Press Tab: focus goes to **DEFINIÇÕES** (background topbar), then **ABRIR O CONSELHO DE MINISTROS →** (background main CTA — pressing Enter here changes the game screen behind the open archive), and only on the 3rd Tab enters the dialog (`FECHAR ✕`). `leftModalAfterTabs: true` for both Archive and Settings; 12–14 Tabs walk straight out of the modal into background content and browser chrome.
  3. Escape closes both (pass), but focus is **not restored** — `activeElement` becomes `<body>` (no visible focus).
  4. Archive tabs: `role="tab"` on all three without `aria-controls`, `id`, roving `tabIndex` or any `role="tabpanel"`; ArrowRight on the focused tab does nothing (`afterArrow: {focused:"Pessoas", selected:["true","false","false"]}`). Selecting an entry swaps the article silently (no live region / no `aria-current` on list items).
  5. On start screen, opening Archive leaves focus on `ARQUIVO HISTÓRICO` (`inModal:false`); first Tab happens to hit `FECHAR ✕` only because the modal is appended last in DOM.
  6. The archive's `<header class="archive-head">` is exposed as a second `banner` landmark inside the dialog (see `aria-archive.txt`).
- **Suggested fix:** build one reusable `Modal` component: on open store `document.activeElement`, focus the dialog heading or close button (`tabIndex={-1}`), keydown handler traps Tab/Shift+Tab within the dialog, mark the app root `inert`/`aria-hidden` while open, on close restore focus to trigger. Use `aria-labelledby` pointing at the `h2`. Archive: implement tablist pattern (roving tabIndex, ArrowLeft/Right/Home/End, `aria-controls` + `tabpanel`, or simply use ordinary buttons with `aria-pressed`), add `aria-current="true"` on the active entry, change `<header>` inside dialog to `<div>`.

### P1-2 — All three Settings switches are unnamed for screen readers; Settings (text size, reduce motion, mute) cannot be reached from the Start screen

- **Where:** `src/App.tsx:256-267, 270-285, 314-325` (label in sibling `<span>`, switch text is only "Ligado/Desligado"), `src/ui/Screens.tsx:13-55` (StartScreen has no TopBar/Settings button).
- **Reproduction & evidence:**
  1. Seed a save, open **Definições**, read the accessibility tree (`proof/tmp/aria-settings.txt`): `- text: Reduzir animações` followed by `- switch "Desligado"`; the three switches all expose accessible name **"Desligado"** with `aria-label:null`, `aria-labelledby:null`. A screen-reader user hears three identical "Desligado, switch" controls and cannot tell them apart.
  2. On the fresh Start screen, the only buttons are **Novo Governo**, **Continuar** (if save), **Arquivo histórico** (`hasSettingsButton:false`). A user who needs larger text, reduced motion, or mute before starting has no way to set them until after starting a game. (`M` toggles mute invisibly, but nothing documents this on the Start screen, and it gives no visual feedback.)
  3. Text-size slider: `loadSettings` clamps 0.88–1.34 (`App.tsx:57`) while the A−/A+ buttons clamp 0.9–1.32 (`App.tsx:240,249`); a stored 1.34 renders "134%" and A− jumps to 126%. Range sliders `Volume da música`/`Volume dos efeitos` are 130×16 px.
- **Suggested fix:** put the label inside each `<button role="switch">` or add `id` on the label span + `aria-labelledby`; give the text-size value `aria-live="polite"`. Add an always-available **Definições** button to StartScreen (or a compact icon in the start action strip / overlay reachable before starting). Align clamp bounds to 0.9–1.32. Consider a "Sons" note about `M` being global and show a small muted indicator when on.

### P1-3 — Focus management, live announcements, and focus-indicator contrast fail in phase transitions

- **Where:** `src/App.tsx:105-107, 154-204, 363-375`; `src/ui/SceneView.tsx:35-99`; `src/ui/TopBar.tsx`; `src/ui/styles.css` `:focus-visible` (`--gold #b08a44`); `index.html` `<title>`.
- **Reproduction & evidence:**
  1. Keyboard-only full playthrough reached the epilogue in 33 state iterations (14 scenes, 6 war rooms, 6 reports, archive, settings), so the flow is completable. **However**, all **48** recorded primary transitions (Start→Prologue, every choice→outcome, every Continue→next scene, briefing→scene, resolve→report, report→next, warroom→report) left `document.activeElement === <body>`. There is no focus move to the new heading/outcome panel; `document.title` never changes; no `aria-live` region exists on any screen (`ariaLive: []`, `roleAlert: 0` on all 7 static screens). The outcome panel's `role="status"` is inserted together with its text, so announcements are unreliable. Only because Chromium keeps a sequential-focus starting point at the removed button does the next Tab land near the target in 1 press; behaviour in Firefox/Safari is untested and typically resets to the top of the document.
  2. Chip/tab steppers have no live announcement when values change; validation warnings are not announced.
  3. Focus ring `:focus-visible { outline: 2px solid #b08a44; }` is the only indicator (verified on every control: `solid 2px rgb(176,138,68)`, `box-shadow: none`). Contrast vs surfaces: paper-card **2.87:1**, paper-light **2.82:1**, choice bg **2.89:1**, page bg **2.29:1**, primary button **2.91:1** (topbar dark 4.14:1) — below the 3:1 WCAG 2.2 non-text/focus-indicator minimum on all light surfaces.
- **Suggested fix:** on each phase/scene/outcome change move focus to the screen's `h1` or outcome heading (`tabIndex={-1}`, no visible ring needed for programmatic focus), update `document.title` (e.g. `As decisões do trimestre · 1961 · O Ano Horrível`), and add a persistent polite live region announcing the new phase/scene title; keep a labelled live region for stepper/pool/reserves totals. Change focus outline to a dark ink/oxblood double ring or add a contrasting outer ring that reaches ≥3:1 on paper **and** ≥3:1 on dark topbar/oxblood buttons (e.g. two-tone: 2 px `#1f1b16` + offset 2 px `#f8efdd` or `#581c15` on light), preserving visibility in forced-colours mode.

### P1-4 — Irreversible save-wiping actions have no confirmation; a new game is not persisted until the first action

- **Where:** `src/ui/Screens.tsx:35-37, 270-272`; `src/App.tsx:134-146, 330-332` (`startNewGame` removes save and resets state without a dialog), `src/App.tsx:366` (prologue open is the first `persist`).
- **Reproduction & evidence:**
  1. With an in-progress save, from the Start screen click **Novo Governo** (or on the Epilogue click **Novo Governo**, or open Definições → **Recomeçar do prólogo**). No dialog/alert appears (`dialogs: 0`), `localStorage['guerra-colonial-save-v1']` is immediately `null`, and the prologue appears. Quality bar §6 explicitly requires irreversible decisions warned and confirmed.
  2. From Start, click **Novo Governo**, then reload before clicking "Abrir o gabinete": the save is gone and the Start screen has **no Continuar** button (`save:null`, `hasContinue:false`). The new game only starts being persisted after the first scene action. Same happens after Epilogue → Novo Governo → reload.
- **Suggested fix:** add a small confirm dialog for destructive actions when a save exists (or when starting over from epilogue/settings): "Isto substitui a partida guardada. Recomeçar? [Cancelar] [Recomeçar]". Persist the prologue state when the new game starts (call `persist(startPrologue(...))` instead of only `setState`).

### P1-5 — Double-clicking "Avançar para …" on the report skips the entire next-quarter briefing and jumps into the first scene

- **Where:** `src/ui/ReportView.tsx:137-141`, `src/ui/Screens.tsx:181-185`, `src/App.tsx:196-204, 175-182`; absence of transition click guard.
- **Reproduction & evidence:**
  1. Seed a report (e.g. turn 0, Janeiro–Abril 1961) and double-click **Avançar para Mai–Ago 1961 →** at its centre.
  2. Result: screen is **scene "As primeiras tropas" (Maio de 1961)**; the turn-1 briefing is never shown. The first click calls `afterReport` → briefing; the second click (same coordinates) lands on the briefing's primary CTA **Abrir o Conselho de Ministros →**, which immediately calls `enterScenes`, entering the scene queue. (`reportNextDblClick: {sceneVisible:true, briefingVisible:false}`.)
  3. Control tests: dblclick on a choice, on Continue, on prologue "Abrir o gabinete", on briefing CTA, and on war-room resolve do **not** double-apply state (resolve stays on report; choice stays on outcome); `dblclick` on choice at right edge and on 390×844 mobile is also safe. So this is a geometric hit-through on the next screen's CTA, not double state mutation.
- **Impact:** a common user habit (double-clicking a big primary CTA) silently skips narrative content; there is no back/log to recover it.
- **Suggested fix:** focus the new screen's `h1` on phase change AND ignore pointer activation of a freshly mounted screen's primary CTA for ~250–350 ms after a phase transition (e.g. a small `usePhaseTransitionGuard`/`pointer-events` lock in the first task, or require pointerdown after mount). Add a Playwright regression: double-click report next button → expect `.briefing-screen` visible and no scene entered.

### P1-6 — Mobile and 132% text-scale layout: war-room horizontal overflow, oversized sticky topbar, and focused controls hidden under the topbar

- **Where:** `src/ui/styles.css` `.topbar { position: sticky; flex-wrap: wrap }`, `.panel-head { display:flex; justify-content:space-between; ... }` (no `flex-wrap`), `.pool-counter`, `@media (max-width: 760px)` rules (`.topbar-meters { order:3; flex-basis:100% }`, chips `min-width:64px`).
- **Reproduction & evidence (measured on snapshot):**
  1. **Horizontal overflow:** viewport **390×844**, Settings font scale **132%**, open War-room (turn 0 state): `document.documentElement.scrollWidth = 450` vs `innerWidth = 390`. Offender `.pool-counter` right edge **450 px** while `.alloc-panel` is 331 px wide (280→360), because `.panel-head` is `nowrap` with title 201 px + counter 170 px. This is the only overflow among 96 screen×viewport×scale combinations (and confirmed by a 56-combination spot re-check on the 17:22 build; 90% and 100% are clean everywhere).
  2. **Sticky topbar height / screen share:** 1440×900: 69 px (1), 90 px (1.32). 1280×720: 69 px (1), **147 px (1.32, 20% of viewport)**. 1024×768: 69 px (1), **168 px (1.32, 22%)**. 390×844: **216 px (1, 26%)**, **282 px (1.32, 33%)**. On mobile the topbar is one office row + one actions row + two chip rows of 8 chips, all sticky.
  3. **Focus under sticky bar:** at 390×844 war-room, Shift+Tabbing up from the bottom produces 4 events where the focused doctrine card sits under the topbar (e.g. card top 137 px / −11 px vs topbar bottom 216 px). No element is covered at 1024×768/1440×900 or in the scene.
  4. Archive at 390×844 @132%: viewport for the entry article is 225 px high for 1,256 px of scroll content (list 160 px, scrollHeight 865).
- **Suggested fix:** `.panel-head { flex-wrap: wrap; }` and let `.pool-counter` wrap/shrink (`min-width:0`). Make the sticky header compact: on ≤760 px (and ideally when height > 100 px) stop pinning the meter strip (pin only a slim office/actions row, or show meters as a non-sticky collapsible strip/horizontal scroll row), cap sticky height to ~72–88 px; add `scroll-margin-top` equal to topbar height to all focusable elements/headings; consider `position: static` topbar at high zoom/mobile. Add overflow/topbar-height checks at 390@132 to the proof script.

### P1-7 — Content contradictions in scenes/briefings (latest 17:22 snapshot)

All reproduced in the real UI via seeded saves (`proof/tmp/content-audit.json`) and source lines below.

- **a) `t0_abrilada` "Perdoar e manter Botelho Moniz" outcome contradicts itself and the next briefing.** `src/content/era1961/scenes.ts:222-224`: "Botelho Moniz **fica na Defesa** e sai reforçado; … À noite, Salazar explica ao país que **assumiu a Defesa** porque a explicação é Angola." On this path Salazar did not assume Defence; the new turn-1 briefing correctly reads "Governo de abertura: Botelho Moniz mantém-se na Defesa" (`briefings.ts:60-62`). Remove/replace the last sentence for `perdoa` (e.g. "À noite, Salazar explica ao país que a explicação é Angola." without claiming he took Defence).
- **b) Turn 4 scenes are played out of chronological order.** `SCENES` puts `t4_estudos` (line 585; `dateLabel: '21 de agosto de 1962'`) before `t4_guerra` (line 642; `dateLabel: 'julho de 1962'`). Browser: scene 1 "Estudos Gerais — 21 de agosto de 1962" → scene 2 "A guerrilha aprende — julho de 1962". Swap order in `SCENES` (and the turn-4 briefing agenda order if desired), or re-date the second scene (e.g. setembro de 1962 after the August decree; content says "Em 1962…" and describes FNLA/GRAE from March/April).
- **c) `t3_reformas` forced-crops contradiction.** Setup says the ban on compulsory crops "já tinha sido decidida em 1961; o Código é o complemento que falta" (`scenes.ts:527`), and the codex states the Código "não proíbe culturas obrigatórias" (`codex.ts:214`). Yet the `apoiar` label promises "garantir o fim das culturas obrigatórias" (line 549) and the `travar` outcome says "O Código fica na gaveta. **As culturas obrigatórias continuam.**" (line 579). Fix labels/outcomes to the post-correction history (e.g. `apoiar`: "publicar o Código do Trabalho Rural e aplicá-lo com fiscalização"; `travar`: remove "As culturas obrigatórias continuam", replace with e.g. "A fiscalização do trabalho rural fica por fazer").
- **d) `t4_estudos` decree already enacted vs "fica por assinar".** First block: "O Decreto-Lei n.º 44 530 **cria** os Estudos Gerais…" (`scenes.ts:593`); `adiar` outcome: "O decreto dos Estudos Gerais **fica por assinar**" (line 636). Frame the block as a decree ready to sign/held for decision (e.g. "O decreto-lei… está pronto…" / "se assinado, cria…").
- **e) `t3_estudantes` setup/Caetano/outcome continuity.** Opening says police "Esta manhã … ocupou a Cidade Universitária e **carregou sobre centenas de jovens**" (line 470); Caetano then says "Se a polícia **voltar a entrar**, não poderei continuar à frente da reitoria" (line 480); `recuar` outcome says "A autorização sai a tempo das celebrações… Os estudantes cantam e discursam **sem polícia à porta**" (line 502), never addressing the occupation/charge that already happened that morning. Reconcile (e.g. block 1: police occupied the University / banned the celebrations without "carregou"; or `recuar` outcome: police withdraws and inquiry follows).

### P1-8 — Epilogue states invented troop numbers that can contradict the simulated state

- **Where:** `src/content/era1961/endings.ts:155-158` (`if (f.tropasLocais) extra.push('Os soldados angolanos são já cerca de um quarto do Exército em Angola (cerca de 11 mil em 45 mil no fim de 1962); …')`); flags set in `scenes.ts:291` (`t1_chegada` → `locais`, no troop change) and `scenes.ts:665` (`t4_guerra` → `angolanos`, +4 troops).
- **Reproduction & evidence:**
  1. Seed an epilogue state with `theatres.angola.tropas = 9` and `flags.tropasLocais = true`. Epilogue seeds still claim "cerca de 11 mil em 45 mil no fim de 1962". Historical sample in tests has 49 troops; random runs range widely (5–60+). The sentence is fixed text independent of `state`.
  2. The `locais` choice at `t1_chegada` ("Colunas com guias locais e recrutamento de soldados angolanos") sets `tropasLocais: true` without adding any `tropas` (only guards/guides/recruitment), so even selecting it alone produces the "one quarter of the Army, 11k of 45k" claim; the flag is boolean and cannot distinguish the two choices.
  3. Epilogue screen itself shows no troop figure, so a player coming from the last report (e.g. 49 mil) can see a different number in the ending text.
- **Impact:** violates pillar 4 ("Numbers are visible and honest") and makes the model feel fake right at the payoff.
- **Suggested fix:** derive the sentence from state (compute final `angola.tropas`, e.g. "No fim de 1962, os soldados angolanos são já parte essencial do dispositivo (X mil homens em Angola)") or remove the invented figures and keep it qualitative. Separately track `recrutamentoLocal1961` vs `soldadosAngolanos1962` flags (or a counter) if the text should differ. Add a test asserting no ending text contains a literal troop count that differs from `state`.

### P1-9 — Doctrine cards and a report warning promise effects the simulation does not implement

- **Where:** `src/content/era1961/operations.ts:7-28` (card text) vs `src/sim/engine.ts:430-434` (`DOCTRINE` table), `engine.ts:436-512` (`resolveAngolaWar`), `engine.ts:331-371` (national effects & warnings), `engine.ts:228` (`validateOrders` unit).
- **Reproduction & evidence (code-level comparison; `doctrine` values in `engine.ts:431-433`):**

| Text shown to player | Model reality | Mismatch |
|---|---|---|
| **Golpe rápido e mobilidade**: "Mais eficácia militar e **menos baixas próprias**, à custa de mais mortes civis e de menor apoio" | `movel: { mil:1.25, control:0.9, apoio:-0.4, civ:1.25, govCas:1.1, eqW:1.3 }`; own deaths use `doc.govCas` directly (`militaresMortos = (40 + guerrilha*1.4 + op)*doc.govCas*…`, lines 487-492) | `govCas 1.1` is the **highest** of the three (ocupacao 0.9, psicossocial 0.85): for equal guerrilla/equipment/operation, `movel` produces **more** own dead, not fewer. Either change text or `govCas` values. |
| **Ocupação e controlo das populações**: "…**prende efetivos** e pesa sobre a vida das populações" | `ocupacao: { mil:1.0, control:1.2, apoio:0.3, civ:1.42, govCas:0.9, eqW:1.0 }`; no troop lock/fixed cost exists anywhere | "prende efetivos" is unimplemented. Remove it or implement a readiness/upkeep penalty. |
| **Acção psicológica e reformas**: "Ganha apoio e **credibilidade internacional quando acompanhada de investimento**, mas sem tropas suficientes quase não trava a guerrilha" | `psicossocial: { mil:0.75, control:0.8, apoio:1.2, civ:0.82, govCas:0.85, eqW:0.8 }`; `apoio +0.5` is unconditional (line 479); no internacional term for doctrine (lines 336-341 only use diplomacia allocation, `alfabetizacao`/`autonomiaAceite` flags, civis > 2500); no "investimento" conditionality | "credibilidade internacional" is absent; conditional "quando acompanhada de investimento" is not modelled. Because `mil:0.75` lowers effort, the "sem tropas suficientes quase não trava" sentence is only flavour, and the `ang.tropas < 14` warning triggers text with no dedicated effect. |
| Report warning: "Os relatórios de baixas civis são pesados: a imagem externa de Portugal **e a relação com as populações** ressentem-se." (`engine.ts:363-365`) | Warning fires at `civisMortos > 2400`; the only mechanical effect is `internacional -= 0.8` when `civisMortos > 2500` (line 341). There is no `apoio` effect at all. | Threshold mismatch (2400 vs 2500) means 2400–2500 emits a warning with zero effect; "relação com as populações" has no mechanical counterpart. Align thresholds and either add an `apoio`/`legitimidade` effect or reword. |
| `validateOrders`: "excede o envelope extraordinário em X **milhões de contos**" (`engine.ts:228`) | UI/engine units are **milhares de contos** (pool 800; "800 milhares de contos") | Wrong unit in an API-reachable error (UI steppers prevent reaching it). |

- **Suggested fix:** decide the authoritative mechanics (Game Design), then make card/warning text and constants match, with a unit test asserting each doctrine's descriptive claims against computed single-turn deltas (e.g. own-death ordering, internacional delta with/without investment). Fix the unit string and warning threshold.

---

## 5. P2 — polish, secondary accessibility, and quality-bar gaps

### P2-1 — Tap targets below 44×44 px (mobile and desktop)
Measured at all 4 viewports (same sizes at 390×844 as at 1440×900): war-room alloc steppers **34×34** (14 small controls on the screen incl. `−`/`+`), contingent stepper 42×42, topbar **Arquivo 74×29** and **Definições 92×29**, Archive tabs **76×34**, Settings switches **63×28** (82×36 at 132%), sliders **130×16**, Start "Arquivo histórico" 280×38. Quality bar §6 "no precision clicking"; WCAG 2.5.8 AA minimum 24×24 is met, mobile 44×44 recommendation is not. Fix: enlarge hit areas (min-height 44 px, padding/`:before` expansion) especially steppers, topbar and switches; keep visual density with larger invisible padding.

### P2-2 — Topbar meter semantics & micro-typography
`proof/tmp/aria-briefing.txt`/`aria-scene.txt`: the banner reads as one flattened string `"… Tesouro 2600 milhares de contos Economia 56 Autoridade 64 … Golpe 39"`; `.topbar-meters` has `aria-label="Indicadores nacionais"` on a generic `div` (ignored — no group/list role exposed), chips are non-focusable `div`s (`tabIndex:-1`), and values/scales are in `title` tooltips only ("Economia: 56/100", "Risco de golpe militar (0–100)") which keyboard and touch users cannot open. `Golpe` has no scale in visible/accessible text. Chip typography is **9.3 px** labels and **8.3 px** sub-label (`.chip-label` .58rem, `.chip-sub` .52rem) with chip-sub contrast **3.89:1** (`#9c9482` on blended topbar). Fix: make `.topbar-meters` a labelled `<section role="group" aria-label="Indicadores nacionais">` or `<ul>`; give each chip a clear accessible phrase (`Economia: 56 de 100`), expose `Golpe: 39 de 100`, raise chip fonts to ≥11–12 px, darken `.chip-sub` to ≥4.5:1 (e.g. `#c9b992`-like), and avoid relying on hover `title`.

### P2-3 — Secondary text contrast
`--ink-faint #7b6f5e` on paper-card `#f8f2e4` = **4.40:1**, on paper-light `#f7f0e0` = **4.32:1** (fail 4.5:1 normal text) and is used for `.scene-date`, `.alloc-hint`, `.op-note`, `.panel-foot`, `.archive-item span`, `.settings-note`, `.epilogue-foot`, etc. Many are 0.82–0.96 rem. Fix: darken to a value giving ≥4.5:1 on `#f7f0e0` (e.g. around `#6b604f`) and re-check. Positive: primary ink, oxblood, body copy, newspaper and doc-block text all measured ≥6:1.

### P2-4 — Decorative/accessibility details in scene/start/epilogue markup
`.choice-letter` A/B/C is exposed in each choice's accessible name (`button "A Ordem primeiro: …"`) though no letter shortcut exists (pressing `b` does nothing; Space/Enter work). Mark it `aria-hidden="true"` or implement letter hotkeys. Decorative `✦` in `.start-rule` and epilogue is exposed as text (`decorativeStars ariaHidden:false`); hide with `aria-hidden`. Epilogue history `<ol>` scroll box is focusable via Tab in Chromium (good) — add `aria-label="As suas decisões"`/`tabIndex=0` explicitly for cross-browser keyboard scrolling.

### P2-5 — Operation availability: disabled cards unreadable by keyboard, vague reason, inconsistent repeat rules
In a turn where `op_fronteira` is unavailable (state with 5 mil troops, turn 4), the card is `<button disabled>` (programmatic focus fails, skipped by Tab) with note "Indisponível: Disponível em 1962, com pelo menos 20 mil homens em Angola. Reduz a recuperação…". Keyboard users can't focus it to read why, and the text never says what is actually missing (troops needed vs already done), plus it repeats "Disponível…" after "Indisponível:". After doing `op_fronteira`, it remains listed disabled for later turns with the same generic note. Meanwhile `op_norte` has no once-only flag and can be bought twice (turn 1 and turn 2), while `op_fronteira` cannot — inconsistent rules. Fix: render unavailable ops as focusable cards with `aria-disabled="true"` and an explicit computed reason ("Requer mais 7 mil homens em Angola (tem 5 mil)" / "Já realizada neste ano"); decide and document repeatability, enforce/test it.

### P2-6 — Number formatting, units and missing war-room history
- Report indicator row shows `Reservas do Tesouro -70 −170` and deltas like `+1340`: `signed()` (`ReportView.tsx:11-15`) does not apply `toLocaleString('pt-PT')`, and negatives use ASCII hyphen in reserves (`fmt`/`toLocaleString`) while deltas use U+2212 — inconsistent with `2 600` grouping elsewhere. Use `Intl.NumberFormat('pt-PT')` for signed values and a single minus convention.
- Report indicator list and WarRoom "Tesouro" breakdown omit the unit "milhares de contos" on every number (only the topbar treasury chip and pool counter state it). Add unit to the panel headings/labels.
- WarRoom shows a `−0` row for "Novo contingente (0 mil homens × 25)" — suppress the deduction row or show `0` when zero.
- Report reserves row has no bar while the 6 meters do (`indicator-reserves`), breaking visual rhythm; consider a capped bar or aligning widths.
- Epilogue "Estado do País" omits the coup-risk gauge and Angola/troops/casualty-by-theatre context shown in reports; "As suas decisões" lists only the 14 scene choices and omits all 6 war-room orders (allocation, contingent, doctrine, operation) — progress feedback / decision-history gap.

### P2-7 — Memory/accessibility-minimum gaps & untracked choices
Quality-bar §6 asks for "story so far" summaries, event log, objectives/status, re-read log; Archive is codex-only (no decisions log or scene re-read). No sans-serif font option, dyslexia-friendly option, colour-blind palette preview, contextual difficulty, or settings preview exist. All strings are not externalised with ids (hard-coded PT strings in TSX and `engine.ts` report/press text, contrary to quality-bar §7). Engine audit: **22 of 44** scene flags are never read anywhere (`santaMariaDura/Silencio/Mobiliza`, `cassanjeMaoDuracao`, `cassanjeLaissezFaire`, `reforcoLimitado`, `esperar1961`, `moreiraUltramar`, `abriladaResolvida`, `reocupacaoNorte`, `defensiva`, `teseUnitarista`, `aliadosOnu`, `goaApelo`, `franqueza1961`, `otimismo1961`, `caetanoAliado`, `caetanoNegociado`, `estudosAdiados`, `maisContingente`, `maisAviacao`, `moreiraLimitado`); 8 meter entries are literal `0` no-ops (e.g. `t3_estudantes.negociar` opiniao 0/autoridade 0), and `caetanoAliado` promises "talvez um aliado para o dia em que a cadeira apertar" with no later payoff. Not bugs per se, but choices with zero/identical downstream consequence weaken Mastery/Autonomy; either remove dead flags/zeros or wire at least one briefing/report/epilogue reference for the biggest ones.

### P2-8 — Settings/state minor edge cases
- Clamp mismatch 0.88–1.34 (load) vs 0.9–1.32 (UI): stored 1.34 displays "134%" and A− goes to 126%.
- OS `prefers-reduced-motion` suppresses animation via CSS, but the Settings switch still shows "Desligado" (no sync/initial value from media query).
- `M` mute shortcut: toggles silently with no persistent visual indicator when Settings is closed, fires on key repeat, and works while a modal is open (buttons are not excluded, only INPUT/TEXTAREA). Add a small muted badge/aria-live toast and ignore `e.repeat`.
- Engineering: `sfx('boom')` is called inside the `setState` updater in `onNextTurn` (`App.tsx:199`) and `persist`/`setSaved` are called inside updaters (`onChoose`, `onAdvanceScene`, `onOpenCouncil`, `onConfirmOrders`, `onNextTurn`). React StrictMode double-invokes updaters in dev, so the boom cue can double-fire and storage writes are side effects in a render-phase function. Move side effects out of updaters.
- Settings modal is 618 px at 100%, 792 px at 1440×900@132%, and scrolls internally at 390×844@132% (client 741 vs scroll 988; "Fechar" is below the fold until scrolled — focus scrolls it into view, so usable). Acceptable but consider pinning the footer.
- Archive at 390×844@132%: entry pane 225 px for 1,256 px content; list 160 px — usable with inner scrolling, cramped.
- `loadSave` returns `null` for invalid saves but leaves the bad key in storage (harmless once validation is fixed, but clear it on rejection).

### P2-9 — PT-PT wording and documentation drift
- **Grammar:** "em 1964, **a Moçambique**" (`src/content/era1961/endings.ts:102`; the same seed line in `seeds` correctly writes "Moçambique (1964)") and "**a Moçambique** a acender-se" (`src/ui/Screens.tsx:278`, epilogue footer). PT-PT usage elsewhere is consistently "em/para/de Moçambique" without article — change both to "Moçambique" (e.g. "em 1964, Moçambique"; "Moçambique a acender-se").
- **Docs:** `README.md` still claims "**25** sourced entries" in the Archive (actual **23**: 11 Pessoas, 4 Instituições e termos, 8 Cronologia e lugares) and "`tests/sim.test.ts` **10 tests**" (actual 17 tests across 3 files: sim 10, balance 3, audio-policy 4). README line 59 now correctly mentions the procedural score; architecture list omits `src/audio/`.
- Minor naming: briefing turn-2 agenda says "Goa" while the scene title is now "Trinta e seis horas" (fine as natural language, noted only for consistency); "Baixa do Cassange" is used consistently across scene/codex/README.

### P2-10 — Payload: 88 font files = 1.82 MB of 2.23 MB dist
`dist/` = 2,226,584 B across 90 assets; 88 woff/woff2 files total 1,820,928 B (82%). Runtime loads 18 requests incl. **10 woff2 fonts** (Barlow Condensed 500/600, Playfair 700/900, EB Garamond regular/italic/600/700 across latin/latin-ext, Special Elite). Likely caused by importing full `@fontsource/*` packages (cyrillic, greek, vietnamese, latin-ext, both woff and woff2). Fix: import latin-only woff2 subsets (or self-host subsetted fonts with `unicode-range` and drop unused weights), `font-display: swap`/preload critical face. JS 354 KB raw / 111 KB gzip and CSS 50 KB / 9 KB gzip are acceptable for React 19; latency and CLS are excellent (see §6).

---

## 6. Verification matrices (evidence detail)

### 6.1 Keyboard-only full playthrough (1440×900, Chromium 1248, fresh storage)
- Start order: Novo Governo → [Continuar if save] → Arquivo histórico. Completed with **Tab / Shift+Tab / Enter / Space only**: Start → Prologue → 14 scenes (each choice + outcome + continue) → 6 briefings → 6 war rooms (alloc steppers, contingent, doctrine via Space, resolve) → 6 reports → Epilogue → Archive & Settings checks separately.
- 33 state-machine iterations; 32 screens seen (`scene:…`, `briefing:…`, `warroom:…`, `report:…`); ended on `.epilogue-screen` "A Guerra Instalada".
- Space activates choices; Enter activates buttons; gold 2 px outline visible on all controls (contrast issue P1-3).
- **Focus loss:** 48/48 transition records had `activeElement === body` after Enter on the triggering button. Tabs needed from body to next target = 1 in Chromium (sequential focus starting point retained). Covered-by-sticky-topbar: 0 on desktop; 4 on 390×844 war room Shift+Tab.
- `sceneTabs` showed briefings/scenes/reports all reachable; war-room steppers reached by aria-label names.

### 6.2 Modal / settings keyboard evidence
| Check | Archive | Settings |
|---|---|---|
| Focus inside dialog on open | **No** — remains on `ARQUIVO` trigger behind backdrop | **No** — remains on `DEFINIÇÕES` trigger |
| Tab order after open | `DEFINIÇÕES` (bg) → `ABRIR O CONSELHO DE MINISTROS →` (bg) → `FECHAR ✕` (dialog) … | background buttons → dialog controls |
| Leaves dialog within 12–14 Tabs | **Yes** | **Yes** |
| Escape closes | Yes | Yes |
| Focus restored on close | **No** (`body`) | **No** (`body`) |
| Switch accessible names | n/a | 3 switches all named **"Desligado"** (`aria-label/labelledby` null) |
| Tabs | `role=tab` ×3, no `aria-controls`, no `tabIndex`, no `tabpanel`, ArrowRight no-op | n/a |
| Settings from Start | Archive available; **no Settings control on Start** | — |
| Modal dimensions | 390×844@132%: entry 225/1256 px scroll | 390×844@132%: 743 px visible, internal scroll 988 px (usable) |

### 6.3 Layout matrix (4 viewports × 8 screens × 3 scales = 96 combos + 56-combo spot recheck on 17:22 build)

| Viewport | Topbar @100% | Topbar @132% | Overflow @100% | Overflow @132% | Focus covered under topbar (warroom) |
|---|---|---|---|---|
| 1440×900 | 69 px | 90 px (10%) | none | none | 0 |
| 1280×720 | 69 px | 147 px (20%) | none | none | not tested (CSS same) |
| 1024×768 | 69 px | 168 px (22%) | none | none | 0 |
| 390×844 | 216 px (26%) | 282 px (33%) | none | **warroom: 450 > 390** (`.pool-counter` 280→450, `.panel-head` nowrap) | 4 (Shift+Tab) |

Other layout checks: chip label overflow 0 (flex grows chips); `ind-label` overflow 0 at 132%; epilogue history box 280 px (scroll 674/905/1446 at 100/132%/mobile 132) and focusable via Tab; no text clipping in main screens; sandbox topbar @132% 1280 shows 2 rows (wrapping) — contributes to height.

### 6.4 Functional / engine matrix
- **Vitest:** 3 files, **17 tests passed** (`tests/sim.test.ts` 10, `balance.test.ts` 3, `audio-policy.test.ts` 4).
- **Engine fuzz (mine, independent):** 1,500 runs × 6 turns, random choices + valid random orders on 7 seeds → `errors: 0`; endings `{golpe:72, abertura:479, punho:89, guerra:860}`; `estimateMismatch: 0`; `NaNSeen: 0`; `minRes −3636`, `maxRes 6902`; 370 deficit runs all had the reserves warning (and non-deficit runs never did); `afterReport` idempotent; invalid choice id never mutates; second `chooseOption` is a no-op; JSON round-trip exact.
- **Deficit path in real UI** (seed war-room with reserves 100, +reset): allocate 400 reforço, contingent 30 → warning text appears verbatim "As reservas ficariam negativas: o Tesouro recorrerá a crédito e a cortes (Economia −6, Autoridade −2).", total gets `is-negative`, value **−70**; report shows warning "⚠ As reservas do Tesouro ficaram negativas…", Economia 49 **−6**, Autoridade 66 **−2**, Reservas do Tesouro **-70** **−170**; estimate = actual = −70. Correct; only formatting/unit nits (P2-6).
- **Reload:** mid-outcome reload → Start shows Continuar → resumes same scene, same outcome text, same chosen id, Continue proceeds to briefing. Prologue before opening cabinet is **not** saved (P1-4). War-room orders intentionally reset (acceptable, not stated to user).
- **Corrupt saves:** see P0-1 table. Invalid JSON/null/array/object/wrong version all safe. Settings corruption sanitised (pass).
- **Endings:** all 4 render distinct titles + 2 dynamic paragraphs + seeds + 14 history items in browser: "A Cadeira Treme", "A Semente", "O Punho Fechado", "A Guerra Instalada"; dynamic "abertura"/"punho" paragraphs reflect flags correctly for tested historical path; zero page errors.
- **Double-click/rapid activation:** choice (center, right edge, mobile, and Enter-Enter) → outcome only, safe; resolve → report only, safe; report next-turn → **briefing skipped into scene** (P1-5); scene Continue dblclick → next scene choices intact, safe; briefing CTA dblclick → scene choices intact, safe; prologue open dblclick → scene choices intact, safe.

### 6.5 Performance & runtime metrics
| Metric | Value |
|---|---|
| JS bundle | 354,170 B (gzip 111,376 B) |
| CSS bundle | 50,419 B (gzip 8,972 B) |
| Dist assets | 90 files, 2,226,584 B total; 88 font files = 1,820,928 B (82%) |
| First-load requests | 18 (2 doc/reload artefacts in audit, 2 css, 2 js, **10 fonts**, 2 other); failed: 0 |
| Navigation timing (local preview, 1440×900) | DCL 16 ms, load 17 ms, first-paint 36 ms |
| UI action → visible change | start→prologue 23.5 ms; prologue→scene 24.7 ms; choice→outcome 38.3 ms (< 100 ms budget) |
| CLS (start→prologue→scene→choice→continue) | 0.0001 total |
| Animations | fadeUp 0.4–0.8 s, fadeIn 0.2 s, transitions 0.15–0.6 s; reduced-motion (OS or setting) → 1e-06 s, transitions 1e-06 s |
| Console/page errors | 0 in all normal-flow runs (noisy corrupt-save runs excluded) |
| Audio v0 smoke | `M` toggles `audio.mute` true/false and persists; settings expose music 60 / sfx 70 sliders; no console errors on headless run |

### 6.6 Content consistency register (latest snapshot)
| # | Location | Issue | Status |
|---|---|---|---|
| 1 | `scenes.ts:222-224` vs `briefings.ts:60-62` | `perdoa` outcome: "Botelho Moniz fica na Defesa" + "Salazar … assumiu a Defesa"; briefing says Botelho stays | **Open (P1-7a)** |
| 2 | `scenes.ts:585` vs `:642` | 21 Aug 1962 scene plays before July 1962 scene | **Open (P1-7b)** |
| 3 | `scenes.ts:527,549,579` vs `codex.ts:214` | Ban "já decidida em 1961" vs "garantir o fim" / "As culturas obrigatórias continuam" | **Open (P1-7c)** |
| 4 | `scenes.ts:593` vs `:636` | Decree "cria" vs "fica por assinar" | **Open (P1-7d)** |
| 5 | `scenes.ts:470,480,502` | Police already charged vs "Se a polícia voltar a entrar" vs "sem polícia à porta" | **Open (P1-7e)** |
| 6 | `endings.ts:155-158` | "cerca de 11 mil em 45 mil" fixed text vs actual state; flag set without adding troops | **Open (P1-8)** |
| 7 | `operations.ts:7-28`, `engine.ts:430-434,341,363-365,228` | Doctrine/warning text vs model; "milhões de contos" unit | **Open (P1-9)** |
| 8 | `endings.ts:102`, `Screens.tsx:278` | "a Moçambique" grammar | **Open (P2-9)** |
| 9 | `README.md:29,46` | 25 codex vs 23; 10 tests vs 17 | **Open (P2-9)** |
| 10 | `briefings.ts:30-32`, `:60-62`, `scenes.ts` narrative counts, `codex.ts` | Earlier briefing dated 9 March w/ stale Santa Maria lead + dead `rapidamenteEmForca` branch; unconditional "Salazar assume a Defesa" on perdoa; scene/codex passenger count mismatch (600 vs 600+300/350); briefing "Novo Código" already published | **Fixed before snapshot (§8) — no longer reproduce** |

Consistent/verified: pool 800 in WarRoom and engine; allocation steps 50; per-unit cost 25, upkeep 12, base net 600 all match displayed formulas and reported reserves; report before/after deltas match state; casualty totals accumulate; all 14 scene choices exist and labels match IDs; 4 endings reachable & deterministic; codex fiction flags on Salazar/Botelho/Nogueira; all date labels checked against briefings except turn 4 order and minor agenda titles.

---

## 7. Suggested fix order (minimal path to G2 re-review)

1. **P0-1** save validation + error boundary (+ tests). 2. **P1-4** confirmations + persist prologue. 3. **P1-5** transition click guard (+ e2e test). 4. **P1-1/P1-2/P1-3** shared modal focus trap/restore + switch names + settings on Start + focus-to-heading/live region/title + focus-ring contrast. 5. **P1-6** `panel-head` wrap + compact sticky topbar + scroll-margin. 6. **P1-7/P1-8/P1-9** content corrections + computed ending text + text/model alignment tests. 7. P2 batch (tap targets, topbar semantics/contrast, formatting, ops cards, font subsetting, README). Re-run `npm run proof`, my scripts under `proof/tmp/`, and add regression tests named in each fix.

## 8. Issues observed during the audit and already fixed before the snapshot (verified no longer reproduce)

- Turn-0 briefing was dated 9 March 1961 with lead "O SANTA MARIA REGRESSA AO TEJO" / "Paquete entrou hoje em Alcântara" (ship returned 16 Feb) and a dead `f.rapidamenteEmForca` branch; now 25 January 1961, "O SANTA MARIA CONTINUA DESAPARECIDO", Cassange item, and no dead branch — coherent with the 24 Jan prologue and Jan Cassange scene.
- Turn-1 briefing sub was unconditionally "Salazar assume a Defesa…" even on the `perdoa` path; now conditional on `aberturaAbril1961` ("Botelho Moniz mantém-se na Defesa"). (The `perdoa` **outcome** still contradicts it — P1-7a.)
- Santa Maria passenger/crew counts differed between prologue scene and codex; both now "600 passageiros e 350 tripulantes".
- Corrupt `settings` (`fontScale:'abc'`, `reduceMotion:'yes'`, `fontScale:99`) previously produced `NaN%`, invalid `aria-checked="yes"`, and 1584 px root font / 3960 px scroll width; now sanitised/clamped (minor clamp-bound mismatch remains, P2-8).
- Turn-3 briefing previously said the "Novo Código do Trabalho Rural" was already provoking protests while the memo said "anteprojecto"; now both say "Anteprojecto".
- Turn-1 UN scene previously had narration saying the delegation had already abandoned the Assembly and a `rejeitar` outcome repeating the walkout; now revised consistently.
- Earlier snapshot's temptation phrase "quem te chame fraco"/"o teu escudo" in epilogue extras has been revised to "haverá quem chame fraco ao Presidente do Conselho"/"o escudo e o alvo do Presidente do Conselho"; dynamic `abertura`/`punho` paragraphs now reflect flags.
- Procedural audio layer (settings Som section, `src/audio/`, `M` shortcut) landed mid-audit; re-verified with zero console errors and working mute persistence.

## 9. Small regression checks to add to CI/proof

1. `loadSave` unit tests for all P0-1 payloads + Playwright check that seeding them never leaves `#root` empty.
2. Playwright: open Archive/Settings with keyboard and assert focus moves inside, Tab 20× never leaves the dialog, Escape restores focus to trigger; assert 3 switch names include their labels.
3. Playwright: report next-turn **dblclick** never lands on a scene (briefing remains).
4. Playwright: confirm dialog appears before any save is removed; new game persists at prologue.
5. Layout guard in `scripts/proof.mjs`: assert `scrollWidth <= innerWidth` across 4 viewports × {100%, 132%} × key phases; assert topbar height budget (e.g. ≤ 120 px at 390×844).
6. Content test: scene dates in each turn non-decreasing; ending texts contain no hardcoded troop numbers (or equal state); doctrine description claims match single-turn model outputs (govCas ordering, psicossocial internacional delta, warning threshold vs effect).
7. Contrast token test: `--ink-faint`/chip-sub/focus ring ≥ 4.5/3.0 against their surface tokens.
8. Font payload budget (e.g. dist fonts < 500 KB; latin-only subsets).
