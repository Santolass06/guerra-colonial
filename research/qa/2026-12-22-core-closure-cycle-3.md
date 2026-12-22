# Core-closure cycle 3 evidence — 2026-12-22

## Status

- Branch: `core-closure-prototype`
- Baseline: `169205d` (cycle-2 theatre pacing/exposure)
- Cycle-3 diff: **uncommitted and dirty**
- Push: **not authorised**
- Core closure: **not claimed**; CEO playtest and CC-1 acceptance remain open

This report records the complete working-tree block. The independent whole-diff review is **SHIP** and the final check/proof rerun is green; only the local checkpoint remains pending.

## Implemented prototypes and fixes

### Operation eligibility and recurring characters

- `src/content/era1961/operations.ts`, `src/sim/engine.ts`, `src/ui/WarRoom.tsx`: an operation with `status: emCurso` cannot be authorised again; one-shot operations cannot be launched again after progress or their completion flag exists. Viriato and Fronteira are explicitly one-shot. Repeatable operations may be authorised again only after the prior run has concluded, with a new cost and progress lifecycle.
- `tests/theatre.test.ts`: rejects duplicate in-progress orders in validation and resolution, preserves one-shot completion, and verifies that a repeatable operation starts a new run only after completion.
- `src/ui/CharacterIntro.tsx`, `Portrait.tsx`, `SceneView.tsx`, `Screens.tsx`: D. Emília and Dr. Antero receive localised first-contact cards with portrait, lightbox and Archive action on their first marked speeches. Briefing bond names and portraits open the correct Archive entries instead of behaving as photo zooms.
- `tests/character-intro.test.ts` and browser proof cover first-speech-only intros, PT/EN copy, portrait/lightbox behaviour and bond-to-Archive identity. Independent character-presentation review: **SHIP**.

### D27 Economy-linked fiscal policy

- Optional validated `GameState.taxPolicy`, `Orders.nextTaxPolicy` and `turnOpeningEconomy`; state remains v4 and old saves need no migration. Old saves default to Keep/Keep. A late old save without an opening snapshot uses its available Economy once, then `beginTurn` recaptures it.
- `beginTurn` captures opening Economy after delayed letters and before each turn's scenes; `enterScenes` covers old briefing saves only for turns ≥ 0. The prologue is a pre-turn-0 phase: it has no premature snapshot, and any prologue effects precede turn-0 revenue. Forecast and resolution share `reservesAfterOrders` and the same opening-Economy snapshot.
- Revenue is `max(450, 600 + 3 × (openingEconomy − 56)) + companies(-60/0/+90) + population(-45/0/+75) + historical IT 120`. Reduced/reduced at Economy 0 totals **345**, intentionally below the base clamp because policy deltas apply after it.
- Companies and Population each offer Reduce/Keep/Increase. Revenue, meter and historical-current effects begin the **following quarter**. PREC rejects fiscal orders rather than ignoring them.
- War Room distinguishes current opening-Economy revenue, next-quarter estimate using council Economy, and policy delta computed with the same Economy. Draft sanitisation treats the active policy as the default.
- `details[open]` makes War Room budget/summary static, preventing sticky overlays from covering the opened fiscal panel. Proof hit-tests the fiscal title and captures desktop, next-turn, mobile 132% and mobile 200% states; all four captures were visually inspected.
- `tests/fiscal.test.ts`: ten tests cover all nine policies, snapshot timing (including the real prologue→turn-0 path), forecast/resolution parity, old saves, drafts, PREC rejection, localisation and immediate-reserve content guards. Independent fiscal review: **SHIP**; low findings were addressed.
- Simulation stress evidence: scratchpad scripts `fiscal-sim.ts`/`fiscal-random-sim.ts`, outputs `/tmp/fiscal-sim-output.jsonl` and `/tmp/fiscal-random-sim-output.jsonl`. In 20 free-spending seeds/policy, increased taxes ended with deficit in 0/20, current policy in 7/20 and reduced taxes in 18/20. This demonstrates trade-offs but **is not balance sign-off**; tuning and CEO playtest remain open.

### Audio

- `src/audio/engine.ts`, `src/audio/policy.ts`: distinct 4/4 `theatre` and `prec` arrangements, cue-specific gains and shared beat iteration; legacy cue timing remains covered.
- `tests/audio-arrangement.test.ts`, `tests/audio-policy.test.ts`: routing, gains, durations, legacy timing and fourth-beat coverage.
- Limits: no offline LUFS/true-peak render and no human listening. The music is not claimed as approved or fixed. Scheduler catch-up, reproducible loudness evidence and deterministic variation remain separate designed work, not implemented here.

### Archive, scrolling and treasury

- `src/ui/RichText.tsx`, `src/ui/TermPreview.tsx`: hover/focus shows a non-modal term preview; click opens the full Archive entry.
- `src/ui/scrollFollow.ts`, `SceneView.tsx`, `TheatreView.tsx`, `WarRoom.tsx`: shared viewport/topbar-aware following for new beats, choices, interludes, outcomes, theatre actions and request letters.
- `src/ui/TopBar.tsx`, `src/ui/treasury.ts`, `src/ui/styles.css`: treasury detail mounts only while open; reserves are hidden before decisions and revealed afterwards; the detail is collapsible.
- `tests/term-preview.test.ts`, `tests/scroll-follow.test.ts`, `tests/treasury.test.ts`: positioning, shared wiring and phase/choice/conditional-mount regressions.
- The praised strategic map and photo lightbox are preserved.

### Media and credits

- `public/places/pide-carimbo.png`: unmodified 567×408 PIDE exit-stamp image, Barca d'Alva, 28 August 1968.
- `src/content/era1961/places.ts`, `src/content/credits.ts`, `research/sources/places-manifest.json`, `THIRD-PARTY-NOTICES.md`: PIDE source, author Xicodaponte, CC BY-SA 4.0, unmodified note and credit rows.
- `tests/places.test.ts`, `tests/credits.test.ts`, `tests/credit-text.test.ts`: mapping, source and credit coverage; distributed place/document image count is now six.
- No monogram placeholders were added. Remaining imageless Archive entries and illustration improvements are still open curated work.

### Crash instrumentation and telemetry

- `src/devTelemetry.ts`: global error/rejection capture and `client_error` serialization. Beacon flushing clears the queue only after accepted delivery; missing/false/throwing `sendBeacon` falls back to fetch without dropping events.
- `src/ui/ErrorBoundary.tsx`, `src/App.tsx`, `src/sim/persist.ts`: telemetry plus non-destructive «Tentar recuperar a partida». Destructive reset uses an explicit mode-aware `RecoveryTarget`: guided mode deletes only the guided save, campaign mode only the selected slot, and start/menu/App-level fallback has no destructive action.
- `src/App.tsx`: outgoing phase start is captured before transition overwrite, producing nonzero turn duration.
- `tests/telemetry.test.ts`, `tests/saves.test.ts`: error wiring, phase-start regression, real guided/campaign/no-target reset behaviour and no-`sendBeacon` fallback delivery.
- The CEO classified the observed crash as **not reproduced**. Its root cause remains **undetermined**; telemetry and non-destructive recovery are retained, but no simulation root cause or fix is invented and this alone does not block other work.
- Four private Chromium probe sessions (43 events) were removed from the CEO telemetry log. Backup: `/tmp/opencode/guerra-telemetry.before-probe-cleanup.jsonl`; older sessions were left untouched.

## D26 PT-PT orthography

The CEO selected **PT-PT recomendada** after reviewing PT/BR dual-spelling evidence. Decision and source precedence are recorded in `plan/decisions.md` D26 and `research/sources/orthography-pt-pt.md`.

- An initial universal codemod applied 463 replacements through broad stems. Source review found PT/BR mistakes and scanner gaps, so that migration was discarded and the pre-codemod snapshot restored.
- Final policy: **54 replacements in 18 files**.
- AST comparison against the pre-migration snapshot: 53 changed literals and one intended PT lookup-key change (`Decepcionado` → `Dececionado`); no structural, English-value or ID changes.
- `research/sources/orthography-pt-pt-rules.json`: 21 sourced rules imported by `scripts/qa/orthography-policy.ts`.
- `research/sources/orthography-exceptions.json`: empty at this checkpoint; earlier exceptions are already PT-PT retained forms. The exact-fragment exception engine remains tested for future historical quotations.
- `scripts/qa/migrate-ao90.ts`: dry-run/`--write` codemod through the existing `vite-node`; no new dependency.
- `tests/orthography.test.ts`: project scan, sourced/unique rules, PT-PT mappings, retained forms, synthetic historical exception, nested conditionals/dictionaries, EN/ID exclusion, visible `notes` receivers and JSX text/attribute expression containers with data-selector exclusion.
- PT lookup keys were checked in `relations.ts`, `private.ts` and `en.ts`; English values and IDs such as `inspeccao`, `objectivo`, `efectivo`, `excepcional` and `sectorF` remain stable.
- Exact-source verification for the Resolution 183 quotation remains open History Desk work. The UN PDF/page routes were blocked and must not be retried through the same routes.

## Independent review remediation

The first whole-diff review returned **NOT SHIP** with one blocker and four low findings. The Lead added regressions first and reproduced the failures (guided reset deleted the wrong save, beacon fallback dropped its queue, prologue snapshot was premature, PIDE EN credit remained Portuguese, and scanner fixtures were missed). All five were fixed at their shared root:

- Mode-aware recovery target/gateway plus targeted inner ErrorBoundaries; the outer App fallback is reload-only. Actual reset tests cover guided, campaign and no-target behaviour.
- Beacon queue retained until accepted, with a dynamic no-`sendBeacon` fetch-fallback test.
- Single prologue→turn-0 capture point; a real-path test simulates an Economy change 56→70 and verifies snapshot 70/revenue 642.
- Exact PIDE EN credit/change-note localization, using the same «original image, unmodified» wording as the Credits page.
- Orthography scanning for visible `notes` and JSX expression containers, while expression data selectors remain excluded.

The focused independent re-review returned **SHIP** with no new concrete defect. Its only wording nit (PIDE «unaltered» versus «unmodified») was unified. Non-blocking residual gaps remain: multi-renewal secret/leak operations, real TermPreview portal DOM, DOM-level scroll-follow measurements and mocked-AudioContext one-shot/renewal timing; these are not claimed as covered.

## Final verification on the complete working tree

| Check | Result |
|---|---|
| `npm run check` | **Exit 0** — typecheck, ESLint 0 warnings, **54 suites / 438 tests**, production build, a11y **0 failures / 11 checks** |
| `npm run proof` | **Exit 0** — **343 screenshots / 82 scenes / 35 turns / 1 natural alternative event / 0 console errors / 0 overflow** |
| Proof artifact | `proof/summary.json` refreshed; natural event: «Os colonos levantados» |
| Visual inspection | Desktop fiscal/current/next-turn and mobile fiscal 132%/200% captures inspected; controls legible, no sticky-overlay collision or horizontal clipping |
| Independent reviews | Character presentation **SHIP**; fiscal implementation **SHIP**; final whole-diff review **SHIP** |

Earlier isolated probe artifacts remain in `/tmp/guerra-core-probe.mjs` and `/tmp/opencode/guerra-core-probe/results.json`; the final full proof supersedes their counts.

## Gates and work still open

1. Create the permitted local checkpoint after final docs/agent-docs/orthography/Unicode checks, with the CEO identity; **no push**.
2. Theatre map redesign: pure geometry/filtering/label placement, real nested SVG camera, pointer/wheel/keyboard pan and zoom, independent legend scrolling and mobile numbering. No map-content data changes; preparation mechanics are not authorised to change in this workstream.
3. Human audio listening/taste, objective loudness/true-peak evidence, scheduler catch-up fix and deterministic variation. Original-score direction and default sound-on-first-visit remain CEO-gated.
4. Curated Archive media/illustration/layout work and the visual-rights register. D25 still requires atomic `spinola.jpg` replacement with the existing `illus_spinola.svg` until clearance; Neto photo wiring to MPLA needs its CEO gate. Do not fill imageless entries with monograms.
5. Resolution 183 exact-source verification or an explicitly labelled paraphrase decision; EN theatre tail and explicit manual/platform exclusions.
6. Fiscal balance tuning and CEO playtest; operation/character/fiscal prototypes are not core-closure sign-off.
7. CC-1 acceptance and CEO playtest. D18/D17 remain paused; the core is **not closed**.
