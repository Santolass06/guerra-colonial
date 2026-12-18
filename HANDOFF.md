# Handoff — Quinto Império (2026-12-18, post-merge)

Takeover guide for a new Lead/agent. Read this after `AGENTS.md` and `plan/CONTEXT.md`; it explains where the project stands, how to run and verify it, what was audited/fixed, and what is still open.

## 1. Snapshot and git state

- Repo: `/home/andresantos/Work/guerra-colonial` · public `github.com/Santolass06/guerra-colonial` · branch `master` is the published baseline.
- **Current `master` (2026-12-18 post-reconciliation merge):** `eadbad0` (`eadbad071bb0398997c17dd7288a9143075e2507`) — fast-forward merge of `audit-fixes` (fixes described in `research/qa/2026-12-18-review-reconciliation.md` §8); the follow-up docs commit on `master` (see `git log -2`) records the final APK hash and live verification. Previous baseline `241f681` (= code `1dcdb58`) remains in history.
- **What is in `master` now:** core Lisbon seat Livros I–VI (turn 0–34, 1961–76), V1/V2 visual block (persistent rail, interactive strategic map with Natural Earth outlines, staff-map theatre maps, 28 phase situations / 56 callouts), savings/D23 recovery, accurate newspaper datelines «Portugal · …», GitHub Pages asset-path fix, coherent start menu, **deep-audit remediation `0fc988e`**, and **all reconciliation fixes (0.6.0)** — PT prose/meta fixes, historical residuals (Law 7/74, Sector F, Guinea effectives, floods, Deslandes/Silvino), neutral Constitution/1976-election openings, war-room/PREC draft persistence + leave confirmation, transparent reserve bridge/secret funds/contingent breakdown, real credits/contact + accurate offline wording, public source labels + EN credit localisation, ≥44 px touch targets, project-note dedupe + prominent skip button, focusable sentiment explanations, bonds narrative note, look-ahead caption, audio tension/PREC/anchor/rate-limit objective fixes.
- **Review trail (read before changing content):**
  1. Blind player evaluation (fresh agent, live Pages `1dcdb58`, **8.0/10** fix-first): `research/qa/2026-12-18-blind-independent-evaluation.md`.
  2. Deep independent audit (QA/mechanics/narrative/history/audio, **6.0/10**, potential 8/10): `research/qa/2026-12-18-deep-independent-audit.md`.
  3. Lead reconciliation with claim-by-claim verification, defects and post-fix evidence: `research/qa/2026-12-18-review-reconciliation.md` (see especially §4–§8).
- **CEO decisions (2026-12-18):** fix new + residual defects before merge (done); relationship bonds remain **narrative/qualitative only** with explicit UI note; **no human audio listening now** (validate objectively, do not destabilise audio); post-merge priority keeps **D18 seats before D17 eras**.
- **Live artifacts (rebuilt from merged code commit `eadbad0`):**
  - Live demo: <https://santolass06.github.io/guerra-colonial/> (GitHub Pages, `.github/workflows/pages.yml`, `VITE_BASE=/guerra-colonial/`) — `verified live with Playwright on 2026-12-18: bundle contains all new fix strings (bonds note, look-ahead caption, draft leave notice, secret-funds note, reserve repository URL, EN private-epilogue notice, fine-tune toggle labels), start screen + credits modal (23 rows, repo/contact URL, no placeholders), images 200 under `/guerra-colonial/...`, reached turn-0 briefing («PORTUGAL · QUARTA-FEIRA, 25 DE JANEIRO DE 1961 · 10 CENTAVOS»), look-ahead caption present, strategic map launcher present, 0 console errors, 0 failed requests`.
  - Preview worktree: `/home/andresantos/Work/guerra-colonial-preview` (detached at merged commit, `VITE_TELEMETRY=1` build) served at `http://127.0.0.1:4174/` — used for CEO telemetry playtests (`/tmp/opencode/guerra-telemetry.jsonl`; `node scripts/telemetry-summary.mjs`).
  - Android APK (clean merged code commit, release build, debug-signed sideload, telemetry disabled): `dist-android/quinto-imperio-android-release.apk` and `/tmp/opencode/quinto-imperio-android-eadbad0.apk`, `29,384,745` bytes, SHA-256 `e693a668cae3ccaed864a3104c999836d9398a2ff16df726021417c0b73773ee`, package `pt.quintoimperio.jogo` v0.1.0, minSdk 24/target 37, arm64-v8a + x86_64, zipalign/apksigner verified; **not device-tested** (no device/KVM). Details/install steps: `research/ops/2026-12-18-android-apk.md`.

## 2. Commands and environment

Node 20+ (environment has Node 26); npm dependencies installed; Playwright Chromium at `/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome` (proof resolves it).

```bash
npm ci                 # install
npm run dev            # Vite dev on 127.0.0.1:5173
npm run check          # typecheck + ESLint 0 warnings + Vitest + build + a11y audit (port 4173)
npm run proof          # full Playwright proof on 4173; allow 1500000 ms; writes proof/*.png + proof/summary.json
npm test               # Vitest only (45 suites / 369 tests)
npm run a11y           # scripts/a11y-audit.mjs (11 checks; writes proof/a11y-report.json)
npm run build          # Vite production build (dist/)
VITE_BASE=/guerra-colonial/ npm run build   # GitHub Pages build
scripts/build-android-apk.sh --release      # APK; env auto-resolved (ANDROID_HOME ~/Android/Sdk, NDK 28.2.13676358, JDK 17 via mise)
```

Rules of thumb:
- **Never run proof while another proof/server holds `127.0.0.1:4173`**; proof kills its own IPv4 server on success/handled exit. (Another project may listen on `[::1]:4173`; that does not conflict with proof's `127.0.0.1`.) Use private ports 4194+ for ad-hoc Playwright and kill them when done.
- Proof modifies tracked files under `proof/`; commit refreshed artifacts with gameplay/UI/content commits.
- `proof/a11y-report.json` is produced by `npm run a11y`; proof summary records shots/scenes/alt events/0 errors/0 overflow.
- Commits/pushes must be authored `André Santos <152297920+Santolass06@users.noreply.github.com>` (repo-local identity + `gh` auth `Santolass06`). Never “Studio Director”. **Any product/source/proof edit requires a fresh `npm run check` + `npm run proof` before commit.**
- Current baseline evidence: **45 suites / 369 tests**, ESLint 0, a11y 0/11, proof **323 screenshots, 82 scenes, 35 turns, 1 natural alternative event (`Os colonos levantados`), 0 console errors, 0 overflow** (0 console errors, 0 overflow).
- CI `.github/workflows/ci.yml` runs `npm run check` on push/PR; watch the Actions run after pushes (ESLint covers `scripts/` and `tests/`, not `docs/`).

## 3. Product and architecture map

- **Game:** «Quinto Império — História de Semi-Ficção Portuguesa» (*A Semi-Fictional History of Portugal*), Livros I–VI (1961–1976): Lisbon seat (President of the Council, 1961–74; PREC 1974–76). Narrative strategy: quarterly/annual turns with newspaper briefings, illustrated scenes, requests with costs/delayed letters, war room (contingent, doctrine/branches, operations), three theatres (Angola, Guiné, Moçambique), Theatre of Operations profiles/maps, political PREC council, 5 legacy endings + 5 PREC endings and successor cards. Guided mode «A História Original» follows a documented canonical policy (separate save).
- **Content facts:** 35 turns (0–34), 91 authored scenes (81 scripted + 10 alternative events), 75 requests / 217 options, 14 operations / 28 phases / 70 outcomes / 6 theatre maps, 10 ending IDs, 4 successor cards, 93 codex entries (PT/EN), 44 portraits (18 free-licence photos + 26 original SVGs), 5 place photos. Full EN localisation of scenes/requests/endings/ops/briefings/codex with visible fallback notes and localised photo credits; personal epilogue remains PT-only with explicit EN notice.
- **Directory map:**
  - `src/sim/`: deterministic headless engine. Key files: `types.ts` (GameState/Orders/Effect/DOM-free constants incl. `CONTINGENTE_STEP`, `MAX_CONTINGENTE_PER_TURN`, `stepContingente`), `engine.ts` (turn resolution, scenes, validateOrders, effects, PREC, `estimatedReservesAfter`, reserve bridge `delayedConsequenceReserveDelta`/`sceneChoiceReserveDelta`/`reserveBridgeForTurn`, per-operation theatre note/cue dedupe, `precRequestOptionError`), `theatre.ts`, `strategicMap.ts`, `journal.ts`, `sentiments.ts`, `legacy.ts`, `rng.ts`, `persist.ts`.
  - `src/content/era1961/`: `scenes.ts`, `briefings.ts`, `requests.ts`, `operations.ts`, `endings.ts`, `altEvents.ts`, `codex.ts`, `en.ts` + `enCodex.ts` (large; serialise edits), `theatre/` (14 operation files + `maps.ts` + `geo.generated.ts` + Natural Earth build; callout `sourceRef`s are internal dossier paths translated at render), `private.ts`/`relations.ts`/`interludes.ts`, `portraits.ts`/`places.ts`, `mapMarkers.ts`, `strategicMapGeo.generated.ts`; `src/content/guided.ts`; `src/content/credits.ts` (repo/issues URLs, accurate offline wording, 2026-12-18).
  - `src/content/era1974/`: PREC scenes/requests/reports/endings/flags/briefings/altEvents/sentiments. `flags.ts` holds conflict groups and `PREC_POLICY_KEY_MANIFEST`/`precSceneRequestConflict`.
  - `src/ui/`: `App.tsx` (state machine, routing, audio director, settings, modals, saves, draft lifecycle/leave-confirm, telemetry), `Screens.tsx` (Start/Briefing/Epilogue with reserve bridge, bonds note, look-ahead caption, EN private note), `SceneView.tsx`, `WarRoom.tsx`, `PrecCouncil.tsx`, `GuidedCouncil.tsx`, `TheatreView.tsx`/`TheatreMap.tsx`/`theatreMap.css`/`theatreZoom.ts`, `TopBar.tsx`, `Journal.tsx` + `journalData.ts` + `ViewRail.tsx`, `StrategicMap.tsx` + `MapGlyph.tsx`, `Archive.tsx`/`Portrait.tsx`/`PhotoLightbox.tsx`/`CreditLinks.tsx`/`Credits.tsx`, `SavesModal.tsx`, `Modal.tsx`, `ErrorBoundary.tsx`, `RichText.tsx`, `turnLabels.ts`, `assetUrl.ts`, `textScale.ts`, `warroomMix.ts`, `styles.css`, plus **`ordersDraft.ts`** (draft storage/sanitizer), **`sourceRef.ts`** (public dossier labels), **`creditText.ts`** (EN credit localisation), **`SentimentDetail.tsx`** (focusable details/summary explanations).
  - `src/i18n.tsx`: typed PT (pre-AO90) / EN dictionary; `tests/orthography.test.ts` scans all `src` for post-AO90 spellings.
  - `src/audio/`: `policy.ts` (cue/phase mapping, mix, tension, `tensionAppliesToCue`, PREC-aware `tensionTier`, `cueAnchorForState`, SFX interval/reduced helpers, outcome tones, constants), `engine.ts` (Web Audio `AudioDirector`, `restartKey`, rate-limited SFX), `index.ts`.
  - `scripts/`: `proof.mjs`, `a11y-audit.mjs`, `telemetry-summary.mjs`, `build-theatre-maps.mjs`, `build-strategic-map-geo.mjs`, `build-android-apk.sh`, QA harnesses in `scripts/qa/`.
  - `tests/`: Vitest 45 suites / 369 tests (incl. `content-prose`, `warroom-draft`, `credit-text`, `ui-audit`, `prec*`, `war-model`, `theatre-coherence`, `audio-*`, `i18n*`, `guided`, `saves`, `strategic-map*`, `agent-docs`, `orthography`, `credits`, `agent-docs` guards).
  - `plan/`: `CONTEXT.md`, `decisions.md` (D1–D23), `agent-playbook.md`, `studio-charter.md`, `lessons.md`, `quality-bar.md`, `save-versioning.md`, `seats-expansion.md`, `era-expansions.md`, `sound-brief.md`, `release-checklist.md`, `production-log.md`, `a11y-audit.md`, `desktop-packaging.md`, etc.
  - `research/`: `history/` dossiers (canonical factual references), `qa/` audits/reports/reconciliation, `sources/` licences/credits manifests, `ux/`, `writing/`, `ops/` APK report, `assets/geo/`, `drafts/`.
  - `proof/`: Playwright screenshots + `summary.json` + `a11y-report.json`. `docs/media/`: hero/social/GIF/MP4/screenshots. `src-tauri/`: Tauri v2 desktop + `gen/android/`.

## 4. Saves, persistence, drafts and D23

See `plan/save-versioning.md` for full contract. Short version:
- Envelope v1 `{ envelopeVersion, appVersion, savedAt, state }`; `parseSaveDetailed` statuses `empty|ok|migrated|future|corrupt`; `safeParseSave`; sequential `SAVE_MIGRATIONS` chain (v3→v4 preserved; `registerMigration`/`runMigrationChain`).
- 3 campaign slots: `slot1` = legacy key `guerra-colonial-save-v1`, `slot2`/`slot3` = `guerra-colonial-save-slot-2/3`; active slot `guerra-colonial-active-slot`; guided key `guerra-colonial-guided-v1`; per-slot backup `${key}-backup`; quarantine `quinto-imperio-quarantine-v1` (max 5, export/clear with confirm). Settings `guerra-colonial-settings-v1` separate.
- Write validates state; overwriting valid primary backs it up; corrupt/future quarantined before overwrite; corrupt primary → quarantine + backup fallback & primary repair; future state/envelope untouched; boot never deletes saves; boot notices via `.start-notice`. Explicit delete quarantines raw then removes slot keys. Export writes envelope (or raw for corrupt/future); import validates/migrates and rejects invalid/future/wrong-mode without touching slot.
- **War-room/PREC drafts (B1, 2026-12-18):** `ordersDraft.ts` stores non-default orders under `guerra-colonial-orders-draft-v1:<owner>:<turn>:<phase>` with a signature; `loadOrdersDraft` structurally sanitizes against current requests/operations/constants/PREC mode, rejects corrupt/mismatched drafts and removes them; stale drafts for the same owner are cleaned; `clearOrdersDraftsForOwner` runs on new campaign/guided slot overwrite; default orders clear the draft; Guardar flushes the draft; Menu from WarRoom/PRC with changed draft shows `leave-confirm-modal` («Voltar ao menu? O rascunho fica guardado.» / EN) with cancel/confirm; confirm saves draft and opens start menu, Continuar restores draft. Tests `tests/warroom-draft.test.ts` + proof lifecycle check.
- Saves modal from start screen (`[data-testid="open-saves"]`, PT «Jogos guardados» / EN «Saved games»), 3 slot cards + guided + quarantine. Existing QA/proof raw GameState injection into slot1 still accepted.

## 5. Content/media/legal rules and decisions

- **CEO:** André Santos (GitHub `Santolass06`). Product/user communication in European Portuguese pre-AO90, short and evidence-based. Repo docs/code in English. Never mention Suzerain/HOI4 in product copy. No post-AO90 orthography in `src`.
- **Decisions D1–D23** in `plan/decisions.md`; notable: D16 free-first media (no paid RTP licence/quote, no RTP embeds; credited outbound links, PD/CC media with credit); D17 after core close build seats then go backwards to 1908 regicide (1936–45 → 1910–26 + regicide), then post-25-April updates (1976–86 «A Democracia Conquistada», later decades anthology only); D18 core seats = Governor, Officer, Liberation movement incl. rebel officer inside Movement (further perspectives expansion-only); D19 title/campaign/expansion naming; D20 minimal legal hygiene for GitHub release (licence/EULA/counsel/ratings/signing deferred until Steam/commercial); D21 local-only dev telemetry; D22 no random events in 1961–76 core (only post-1976 expansions); D23 save robustness. **CEO 2026-12-18:** bonds stay narrative-only; no human audio listening now; D18 seats before D17 eras.
- **Telemetry (D21):** enabled only in Vite dev or builds with `VITE_TELEMETRY=1` (production/Pages/Android disabled — Android script unsets it). POST `/api/telemetry` appends JSONL to `/tmp/opencode/guerra-telemetry.jsonl` (`TELEMETRY_LOG` override); `node scripts/telemetry-summary.mjs` summarizes latest session. Preview 4174 is built with telemetry for CEO playtests.
- **Media credit:** Natural Earth public-domain geometry for 5 theatre maps + strategic country outlines; credited in `src/ui/Credits.tsx`, `THIRD-PARTY-NOTICES.md`, `research/assets/geo/README.md`. Portraits: 18 freely licensed historical photos (700×817 exact 6:7 guard test) + 26 original SVGs; place photos 5 (credits in Archive/Credits, localised in EN via `creditText.ts`; credits modal uses real repo/issues URLs). D20 means no root LICENSE/EULA yet; `THIRD-PARTY-NOTICES.md` bundled as `third-party-notices.txt`.
- **Historical method:** use `research/history/` dossiers and cite sources; flag fiction/alternate history; both sides seriously; no invented casualty/victim details (Marosca/Wiriyamu documentary only; Nó Górdio contested totals excluded). **Prose guard:** `tests/content-prose.test.ts` forbids known foreign words/meta phrases and checks PT/EN scene/briefing/codex/engine narrative/report consistency; run it, `orthography`, relevant content tests + full proof after history/content edits. Prefer rewriting editorial/out-of-world notes into in-world prose.
- **Tooling env facts:** GitHub CLI authenticated as `Santolass06`; Pages deploys on push to `master` via `.github/workflows/pages.yml`; CI `.github/workflows/ci.yml` runs check. Android build needs network first time; env auto-detected by script. Proof uses `127.0.0.1:4173` (an unrelated IPv6 `[::1]:4173` listener from another project does not conflict).

## 6. Audit state and known open work

Full evidence table and post-fix changes: `research/qa/2026-12-18-review-reconciliation.md` §8. Summary:

**Fixed in merged `master` (0.6.0):**
- Branch-introduced PT defects (`légitimité`, `approfondir`, `receptionam`, «a reconhecimento»), fourth-wall/meta prose, unsourced PPD 17 July, non-postponed Constitution contradiction and pre-choice 1976 election narration; `tests/content-prose.test.ts` guard.
- Historical/temporal residuals: Law 7/74 first PREC period/edition, Sector F October wording, Guinea ~5,000 effectives in briefing/scene/engine/codex PT/EN (end-1963 ~9,600 in codex), floods up to 700, Deslandes request reframed to incoming Coronel Silvino Silvério Marques (same id/costs/effects, portrait silvino), briefing period-opening caption, public source labels, EN credit localisation, `privateEpilogue` retrospective (Salazar death 27 July 1970) + EN notice.
- Blind B1–B10: draft persistence/leave confirm, 44 px touch targets/topbar, reserve bridge + secret-funds separation + contingent breakdown, credits placeholders/offline wording, public dossier labels, report-note dedupe + prominent skip, copy/a11y fixes (reset, fine-tune toggle, `sc.hint`, focusable sentiment explanations in Briefing/Journal/Rail/PrecCouncil, bonds narrative note, EN credits), all covered by tests + proof.
- Deep-audit structural fixes already in `0fc988e` (PREC conflict guards/disabled options, three-theatre effort independence, shared contingent 0–15 step 5, postponed-election/25 Nov/overseas/mixed PREC paths, July 1976 chronology, Tomás-decides succession + alternate-history badges, PCP-inclusive first Government, grade/exposure-aware theatre narration, audio report/epilogue durations/codas/stings/ducking/mute unlock, mobile 200% reflow, topbar wrap, EN roles/interludes/private/bonds/council/WarRoom/briefing aux).
- Audio objective fixes (0.6.0): tension pad restricted to play cues, PREC tension tier from PREC state, same-cue anchor restart on scene/theatre transitions, SFX interval gating + reduced suppression, limiter/gain/peak/duration/arrangement tests. No human listening/LUFS render (deferred by CEO).

**Remaining open/limitations (not merge blockers):**
- ~110 heuristic written-never-read flags (includes intentional narrative flags, dynamic `ans_<req>` keys and future-seat scaffolding); not cleaned.
- Epilogue/opening reading load needs human playtest judgement.
- `alt_causa_do_rei` remains low-frequency in random play (1/80 earlier; all 10 alt events fired at least once; synthetic triggers pass).
- Audio loudness target / subjective tone still needs a human listening pass and offline LUFS measurement (deferred by CEO).
- Repeated theatre screens on re-authorisation remain by existing `theatre.test.ts` design; report duplication fixed and skip button enlarged.
- Manual screen-reader (NVDA/Orca/VoiceOver), visible Tauri window, non-Chromium browsers, real mobile devices and Android emulator/on-device tests unavailable here (no device/KVM).
- V3 province shadow model not started (optional, CEO-gated); no post-1976 eras or new seats yet.

## 7. Next steps

1. **CEO playtest** of the rebuilt preview (`http://127.0.0.1:4174/`) and Android APK (`/tmp/opencode/quinto-imperio-android-eadbad0.apk`; install steps in `research/ops/2026-12-18-android-apk.md`); collect feedback in `research/qa/` as before.
2. After CEO playtest, build **D18 seats individually** per `plan/seats-expansion.md`: **Governor Guiné V0 → Liberation movement (incl. rebel officer inside Movement) → Officer Moçambique** (do not build all at once; each with evidence gate, tests, proof, docs).
3. Optional V3 province shadow model only if CEO asks; then **D17 eras** (`plan/era-expansions.md`: 1936–45 → 1910–26 + 1908 regicide → post-1976 updates; random events only post-1976 per D22).
4. Standing workflow: read `AGENTS.md` → `plan/agent-playbook.md` → `plan/CONTEXT.md` → `plan/lessons.md` → `plan/decisions.md` → latest reconciliation; delegate to cells; never poll subagents; evidence gate before every commit; update docs after each block; keep branch state clean; rebuild preview/Pages/APK with the same commit discipline.
