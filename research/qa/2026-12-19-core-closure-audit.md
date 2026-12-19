# Core-closure audit — consolidated findings and improvement plan

**Date:** 2026-12-19  
**Requested by:** CEO André Santos  
**Baseline:** `master` at `bc4ab6e851dbaadbde855fba3e05d6d1686b0b6b` (`bc4ab6e`)  
**Status:** read-only audit. No product code, content, tests, proof artifacts or releases were changed; no commit or push was made.

## 0. Executive verdict

**The core is functionally substantial, but it is not closed.** The Lisbon campaign has a complete playable arc and a real technical base. It is not yet at the standard implied by “fechar o core”: the audio experience, period visual fidelity, interaction model and information hierarchy need product-level work, and several evidence gates currently give more confidence than they actually provide.

The recommended sequence is:

1. **Restore trust in the build and its evidence** — deterministic orders, proof enforcement, visible layout defects, reproducible reports and rights/provenance.
2. **Redesign the decision surfaces** — War Room, fine-tuning and Theatre of Operations, using measured prototypes rather than adding more panels.
3. **Raise period visual fidelity and replace the procedural-audio ceiling** — with an explicit asset register and a CEO-approved audio direction.
4. **Run the closure gate and CEO playtest** — only then resume D18 seats or D17 eras.

This is not a recommendation to discard the existing game. The deterministic engine, narrative archive, guided mode, save recovery, PREC conflict handling, period typography and map/text alternatives are worth preserving.

## 1. Method and rating discipline

### Evidence used

- Four specialist reports:
  - [Audio](./2026-12-19-core-closure-audio.md)
  - [Visual craft and fidelity](./2026-12-19-core-closure-visual.md)
  - [Interaction, models and density](./2026-12-19-core-closure-interaction.md)
  - [Systems, narrative, saves and release evidence](./2026-12-19-core-closure-systems.md)
- Independent Lead checks at the pinned HEAD:
  - `npx vitest run` → **45 files / 369 tests passed**.
  - `npx vitest run tests/audio-policy.test.ts tests/audio-arrangement.test.ts` → **22/22 passed**.
  - Fresh Playwright measurements of the real Vite app on a private port.
  - Independent RNG and Archive-layout probes (results below).
  - Inspection of `proof/summary.json` and `proof/a11y-report.json`: **323 shots, 82 scenes, 35 turns, 1 natural alternative event, 0 console errors, 0 recorded overflow; 0 a11y failures in 11 checks**. The full proof was **not** re-run for this audit.
- External research on progressive disclosure, cognitive accessibility, historiographical game design and adaptive music; sources are listed in §9.

### Rating scale

Ratings are directional product judgements, not laboratory measurements. **Closure blocker** means “prevents the CEO’s requested core-closure sign-off”, not “prevents the app from starting”.

| Rating | Meaning |
|---|---|
| 8–10 | Strength; preserve and verify |
| 6.5–7.9 | Functional, with bounded reservations |
| 4.5–6.4 | Major product work required |
| 0–4.4 | Critical for the requested closure |

## 2. Current-state scorecard

| Area | Rating | Closure state | Main reason |
|---|---:|---|---|
| Simulation, economy, war model, PREC and endings | **7.5/10** | Functional, not gate-closed | Complete arc and strong tests, but order-sensitive RNG, hidden state and non-reproducible balance claims undermine the closure claim. |
| Narrative and historical text | **8.0/10** | Strength with reservations | Dossiers, both-sides writing and prose guards are real; per-quote provenance and the EN theatre tail remain incomplete. |
| Game models and interaction | **5.5/10** | **Major** | Theatre queue/repetition, misleading exposure forecast, near-dead top grade, fine-tune friction and hidden model state. |
| UX and information architecture | **5.0/10** | **Major** | The default War Room exposes almost everything at once; the same state appears on many surfaces and progressive disclosure is not the default. |
| Visual craft | **6.0/10** | **Major** | Coherent period identity, but a reproduced Archive overlap, map-label collision, small inline labels and inconsistent map scales. |
| Documented facts in visual assets | **6.5/10** | **Major** | Many map names/figures match dossiers, but current admin-0 geometry is not a period boundary source and rights/provenance items remain open. |
| Period visual fidelity / immersion | **4.5/10** | **Major; CEO judgement required** | Interpretive portraits, indicative uniforms and modern place photographs can read as documentary period evidence even when captions mitigate the issue. |
| Audio, music and SFX | **4.0/10** | **Closure blocker for this CEO** | Ten procedural cues, nine SFX and three stings; no game audio files or ambience layer, limited harmonic/timbral variety, no post-fix loudness render or listening sign-off. |
| Localisation and accessibility | **7.0/10** | Major tail | Broad EN coverage and automated a11y are strengths; theatre narration is PT-only and manual screen-reader/device checks are absent. The Archive overlap also shows that automated checks are insufficient. |
| Release and evidence integrity | **5.5/10** | **Major** | Proof does not fail on overflow, stale artifacts/docs exist, performance is unmeasured, CI does not run proof and licence checks are unfinished. |

**Overall classification: NOT CLOSED (directionally about 6/10).** This is deliberately not an arithmetic average: audio and period fidelity are CEO-visible experience blockers, while RNG/proof/rights are trust blockers.

### Review disagreement recorded

The visual specialist rated the existing craft higher and noted that the blind evaluation gave visual craft 8.5/10. The Lead does **not** use that score to override the CEO’s current direction. The blind review measured a different build and lens; the CEO is the final arbiter of taste. The objective defects are separated below from the broader judgement that the game does not yet feel sufficiently faithful or polished.

The systems specialist initially classified the RNG and proof issues as minor. The Lead reweights them as **major closure-gate issues** because deterministic replay and trustworthy proof are explicit project claims.

## 3. Findings by aspect

### 3.1 Audio — the procedural prototype became the final experience

**Observed**

- `src/audio/policy.ts` defines **10 cue IDs**, **9 SFX IDs** and three outcome tones. `public/` and `src/` contain no game audio files; the score and SFX are synthesized in `src/audio/engine.ts`.
- Seven of the ten cues use the same four-chord D-minor cell; all cues use three-beat bars. The principal voices are four oscillator-based patches (`pad`, `felt`, `pluck`, `pulse`), not the period instruments described in `plan/sound-brief.md`.
- Theatre reuses the `scene` cue and is permanently ducked; PREC has no distinct cue family. Thirteen ending IDs map to four epilogue cues.
- Same-cue scene/theatre transitions restart at `bar = 0` (`src/audio/engine.ts:659-710`), so the arrangement’s later variations are rarely heard.
- There is no ambience bus/bed, no recorded foley sprite, no master-volume control, no visibility suspend/resume and no rendered post-fix LUFS/true-peak report. The proof has no audio assertions.
- The sound brief itself says its recorded-score cue list still targets the old slice and must be revised for the current content (`plan/sound-brief.md:3`).

**Interpretation**

These facts plausibly explain the CEO’s “lack of variety” and “music is bad” feedback: one harmonic cell, one synth palette, one meter, few content-specific cues, repeated loop openings and no ambience contrast. This is an inference from code, not a claim that a listening test was performed.

**Proposal**

1. **Phase 0 — measure first:** add an offline render/loudness/true-peak script and dev-only audio proof hooks. Do not quote current LUFS until this exists.
2. **Phase 1 — repair the engine experience:** distinct theatre and PREC cues, alternate sections, real metric/rhythmic variation, phrase-aware transitions instead of resetting every scene to bar zero, ambience beds, SFX round-robin and missing trigger wiring, master/ambience settings and visibility handling.
3. **Phase 2 — use clean recorded material:** self-recorded or verified CC0/PD foley and ambience with a source/licence manifest and credits, consistent with D16.
4. **Phase 3 — CEO chooses the score path:** revise the cue list for 35 turns, 14 operations, PREC and all ending families; compare in-house original composition with properly licensed libraries, a credited volunteer/commission, or an explicitly accepted procedural ceiling. Approve two or three demo cues before any larger commission.

The previous “no human listening now” constraint needs to be reconfirmed in light of the new feedback. Objective work can proceed immediately; final audio sign-off should not be claimed without an explicit listening decision.

### 3.2 Visual craft — strong identity, real legibility defects

**Observed**

- The paper/ink/oxblood/bottle-green palette, newspaper masthead, typography and document styling are coherent and worth preserving.
- **Archive overlap reproduced independently:** at 1440×900, the Pessoas list had **31 items, 17 shrunk items and 16 pairwise text collisions**. The cause is the global `.archive-item { min-height: 44px; }` rule interacting with flex shrinking in `src/ui/styles.css:7621`. Browser-only injection of `flex-shrink: 0` reduced the result to **0 shrunk / 0 overlaps**; no source file was changed during the probe.
- The current proof checks document-level horizontal overflow, not intra-container vertical collisions (`scripts/proof.mjs:54-64`), so the existing green proof did not catch this.
- `guine_como` has a visible annotation collision around «OCEANO ATLÂNTICO» / «a noroeste, fora da carta»; inline theatre-map text is approximately 9–11 px in the inspected screenshot, below the v04 target of at least 12 px.
- Strategic-map country panels are fitted independently (`scripts/build-strategic-map-geo.mjs:163-190`), so their relative sizes must not be read as a common scale.
- Ten orphan illustration SVGs and an unwired `neto.jpg` add dead weight; the promised greyscale proof gate is absent.

**Proposal**

- Fix the Archive flex rule and add pairwise text-overlap assertions at desktop and mobile sizes.
- Extend map collision checks to all labels/annotations, not only callouts; increase inline label size or make expanded view the default below a measured width threshold.
- State «painéis em escalas diferentes» or implement a shared scale; unify band-label conventions.
- Add the greyscale/pattern proof and an unused-asset guard. Clean dead assets only after checking whether any are intentionally retained as research alternates.

### 3.3 Visual/historical fidelity — honesty labels are not the same as period fidelity

**What is grounded**

- Natural Earth public-domain geometry is vendored and credited; 23 georeferenced map anchors are projection-tested.
- Many period place names and operation details match the project dossiers; Wiriyamu/Marosca is handled documentarily without invented casualty detail.
- Modern place photographs carry some modern-date labels, and real photographs have source/licence/change links.

**What remains weak or unproven**

- The Natural Earth admin-0 extracts are a **current dataset**, not a dated 1961–76 political-boundary source. Coastlines and physical geography can be useful base material, but the data does not prove period-correct political borders. Authored points, routes and insets also remain schematic; a dossier-section label is not per-item primary-source proof.
- The illustration research explicitly describes real-person portraits as **stylised interpretations, not forensic likenesses**, with simplified/indicative uniforms and decorations. Some faces and details are interpreted where no free reference exists. This is a fidelity risk, not proof that every portrait is wrong.
- `soares.jpg` is a 1978 photograph and `otelo.jpg` a 1976 photograph used in a campaign ending in 1976; other illustration notes record period choices and reference-era caveats. These need an explicit date/role review rather than silent reuse.
- Modern place images, including the 2015 Luanda skyline, can still read as period scenery in the Archive. A credit saying «vista de 2015» mitigates but does not eliminate that framing problem.
- Six PD rationales/URLs, four CC BY-SA confirmations and the `spinola.jpg` RTP-origin question remain open in the project’s own rights documents. The machine-readable portrait manifest covers only the original eight photos. These are unresolved verification items, not a legal conclusion.

**Proposal**

Create a **visual historical register** with one row per portrait, place image and map layer: subject, date of image, period represented, source, licence, fact versus interpretation, reviewer and status. Then:

- Label real-person illustrations as **interpretive/non-documentary**, and have History Desk verify rank, uniform, decorations and facial hair; replace or neutralise unsupported likenesses rather than presenting them as evidence.
- Prefer period photographs for historical scenes. If modern images remain, put them in a clearly separate «modern reference» treatment with exact date in caption and alt text; do not use them as unmarked period backdrops.
- Label Natural Earth as modern base geography and source period political boundaries separately, or remove the implication that the outlines are period-authentic. Resolve documented conflicts such as the Conacry distance rather than silently selecting one figure.
- Close the rights register before calling the visual core release-ready. Until the `spinola` decision is made, do not claim full D16 closure.

### 3.4 Game models and interaction — the model is exposed before the decision

**Theatre of Operations**

- Re-authorisation can accumulate many theatre screens; the reconciliation explicitly retains repeated screens by design. Each screen can repeat map callouts, situation, phase rail and timeline, and the timeline renders future phases (`src/ui/TheatreView.tsx:312-345`).
- The map is display-only apart from zoom/expand; it does not let the player inspect a point or route directly.
- **Forecast truthfulness defect:** `isOperationExposed` forces exposure for `falha` or a historical plan (`src/sim/theatre.ts:302-312`), while War Room shows only the numeric risk band. Mar Verde’s historical plan displays risk **57 / «elevado»**, but that plan is always exposed. This is a player-trust issue, not merely copy polish.
- Prior QA found the top `excepcional` grade difficult to reach at sane doctrine fits. That result should be re-run on the pinned HEAD before changing balance; either retune thresholds or show five honest forecast buckets.

**Fine-tuning and orders**

- External feedback item 4 explicitly accepted four coherent presets, but commit `4138926` shipped «no presets» and replaced them with sliders. This is a feedback-to-implementation traceability failure.
- The bars look interactive when fine-tune is closed, while the actual sliders are hidden. `rebalanceMix` moves the other axes on every input, so controls can fight the cursor and zero an axis (`src/ui/warroomMix.ts:37-95`).
- Fine-tuning is not really optional: several operations require values below the default mix, including Fuzileiros ≥30%, Acção Psicológica ≥35% and Ocupação ≥40% (`src/content/era1961/operations.ts`).
- `comando` affects war effort but has no UI occurrence; equipment decay and secret-fund regeneration are not explained; only the first validation error is displayed.

**Proposal**

- Restore the four accepted presets as radio cards that set **both** doctrine and branches; keep fine-tune as an advanced expander with direct value entry and a clear explanation of redistribution.
- Split War Room into two decision steps: **Pedidos** and **Forças e operações**, with a sticky compact summary (reserves, answered count, fit, operations and all validation errors). Collapse full request letters by default while keeping them one click away.
- Consume theatre as one current-operation summary per turn, current phase only, with a collapsed history/timeline and a global skip. Preserve the map and verification as the signature, but remove future spoilers and repeated screens. Guided mode should receive a read-only summary rather than the full theatre-click tax.
- Add an `effectiveExposureTruth` helper and truth-table tests so the forecast matches the resolution model. Surface hidden state in plain language or explicitly document it as intentional fog; do not leave it accidental.

### 3.5 Information density — fresh measurements

The following are fresh DOM measurements from the real app, not estimates from screenshots. “Characters” is approximate visible body text, including repeated chrome/rail text; it is not a word count.

| Surface | Viewport / state | Document height | Body characters | Visible buttons / inputs |
|---|---|---:|---:|---:|
| Turn-0 briefing | 1440×900 | 2,159 px | 3,637 | 13 / 0 |
| Turn-0 War Room, default | 1440×900 | 4,260 px | 8,565 | 51 / 0 |
| Turn-0 War Room, fine-tune open | 1440×900 | 4,251 px | 8,918 | 53 / 6 |
| War Room after resize, fine-tune still open | 390×844 | 8,882 px | 8,404 | 49 / 6 |

The turn-0 requests section alone contained **4,956 characters**. These measurements are not directly comparable with older QA numbers because the build, chosen path, viewport and fine-tune state differ; they independently confirm the same direction.

The previous external playtest asked for a busier/fuller screen, and V1/V2 added a rail in response. The CEO’s new feedback is different and more recent: the answer is **not** simply to remove the rail or add more content. Use progressive disclosure, one primary decision per surface, collapsed secondary detail and a user-controlled density preference. NN/G and W3C sources support this approach, while also warning that accordions can hide information and increase interaction cost; prototypes must measure task success, not just pixel count.

### 3.6 Systems, saves, localisation and release evidence

- **RNG canonicalisation defect independently reproduced.** `resolveTurn` hashes `JSON.stringify` of `orders.doutrina`, `orders.ramos` and `orders.answers` (`src/sim/engine.ts:808`). With seed 42, turn 0 and semantically identical first-option orders:

  | Order variation | Military / civilian / guerrilla casualties |
  |---|---:|
  | Baseline | 68 / 1,004 / 49 |
  | Answers keys reversed | 67 / 1,018 / 50 |
  | Branch keys reversed | 66 / 916 / 42 |
  | Doctrine keys reversed | 59 / 820 / 51 |

  Angola control and reserves were unchanged in these probes. The defect is therefore scoped to random casualty rolls and their feedback, but it breaks “same decisions → same outcome” across click order and draft restoration. Canonicalise key order and add shuffled-key regression tests; also decide whether operation order is semantically meaningful before canonicalising that array.

- **Proof gate hole:** `scripts/proof.mjs:2809-2810` logs overflow but sets exit code only for console errors. Current artifact has zero overflow; the gate would not reliably fail on a future one.
- **Artifact/doc drift:** 334 tracked PNGs versus 323 shots in the summary; at the audit baseline README said 47 public/PREC + 24 private = 81 when the actual composition is 57 + 24 (corrected in this block); balance percentages in docs are point-in-time and not reproduced by a committed artifact; `og:image` is relative and points outside the deployed asset tree.
- **Save floor:** only the 3→4 migration is registered (`src/sim/persist.ts:89-96`). Older v1/v2 saves are quarantined as corrupt rather than migrated, despite broader wording in D23/docs. Either back-fill migrations with fixtures or state the supported floor explicitly; no data loss was found in the current quarantine path.
- **Localisation:** broad scene/request/codex coverage is real, but theatre scene blocks are PT-only and the pre-audit HANDOFF’s “Full EN localisation” wording overstated coverage (corrected in this block).
- **Performance/release:** the quality bar asks for measured response/startup/frame evidence, but no such harness was found. CI runs `npm run check`, not the full proof. APK/device, visible Tauri, non-Chromium and manual screen-reader checks remain unverified.

## 4. Cross-cutting root causes

1. **Model-first UI:** simulation variables were given panels before the player’s decisions were given a hierarchy.
2. **Temporary implementation became final:** procedural audio and schematic/interpretive assets were reasonable prototypes, but no experience-quality pass replaced them.
3. **Feedback lacks traceability:** accepted presets were shipped as their opposite; earlier density feedback and current density feedback also need explicit reconciliation.
4. **Evidence measures the wrong thing:** green tests and horizontal-overflow checks coexist with order-sensitive RNG, visible text collisions and unverified audio/performance claims.
5. **Asset lifecycle is incomplete:** licences, dates, interpretation status, unused files and historical review live in separate documents rather than one enforceable register.

## 5. Prioritised improvement plan

| Priority | Work | Owner / effort | Exit evidence |
|---|---|---|---|
| **P0 — immediate trust fixes** | Canonicalise RNG input; make proof fail on overflow; add Archive/map overlap checks; fix the reproduced Archive collision; correct headline doc counts; make `og:image` deployable. | Engineering, small | Shuffled-order regression green; proof exit-enforced; 0 measured overlaps; fresh artifacts and corrected docs. |
| **P0 — rights and provenance** | Resolve six PD items, four CC BY-SA items and `spinola`; extend the machine-readable manifest to all distributed photos/places. | Research/Assets + Legal + CEO for flagged choices, medium | No unexplained `[to verify]` rows; every distributed asset has source/date/licence/status; D16 decision recorded. |
| **P1 — interaction prototype** | Four presets, two-step War Room, collapsed letters, all errors, current-phase theatre summary/global skip, truthful exposure forecast. | Engineering + Game Design + UX, medium | A/B task-time and misclick measurements; lower text/scroll load without losing required information; exposure truth table green; CEO playtest. |
| **P1 — visual legibility** | Map-label collision solver, readable inline type, scale/honesty note, consistent bands, greyscale proof and dead-asset guard. | Art & Interface + Engineering, small–medium | All six maps checked inline/expanded/mobile; 0 collisions; readable type measurements; greyscale artifacts. |
| **P1 — historical visual register** | Date/role review of portraits and places; interpretive labels; period-boundary review; modern-reference separation. | History Desk + Art & Interface + Research/Assets, medium–large | Every visual asset has fact/interpretation/date/source/reviewer status; no unsupported documentary implication. |
| **P2 — audio foundation** | Offline loudness/true-peak render, audio proof hooks, distinct theatre/PREC cues, phrase-aware transitions, ambience and SFX variation. | Sound & Atmosphere + Engineering, medium | Rendered measurements and cue-coverage proof; no unmeasured loudness claim; mute/reduced/visibility regressions green. |
| **P2 — original score decision** | Demo cues and choice of in-house/library, volunteer/commission or accepted procedural ceiling. | CEO + Sound & Atmosphere, CEO-gated | Approved demo cues, revised cue list, rights manifest and explicit listening sign-off. |
| **P2 — reproducible closure evidence** | Dated balance artifact, performance smoke measurements, save-floor decision, EN theatre decision and doc-count guard. | Verification & Planning + Engineering + Localisation, medium | One pinned commit has reproducible reports; docs quote only current artifacts; exclusions are explicit. |

## 6. Proposed core-closure gate (CC-1)

All criteria must hold on **one pinned commit**. “Accepted exclusion” must be written and owned by the CEO; silence is not acceptance.

| Gate | Objective exit criterion | Current state |
|---|---|---|
| **G1 — static/unit/build** | `npm run check` exits 0: typecheck, ESLint 0 warnings, all tests, build and exit-enforced a11y. | Tests independently green; full check not re-run in this audit. |
| **G2 — trustworthy E2E** | Fresh proof exits non-zero on console errors, horizontal overflow **and measured text collisions**; run-scoped artifacts match the summary. | Artifact green; enforcement and collision coverage open. |
| **G3 — deterministic replay** | Semantically identical orders with shuffled keys produce identical reports; same-seed full replay remains identical. | **Open; independently reproduced.** |
| **G4 — reproducible balance** | A committed script writes a dated artifact for ≥300 runs, all ending families, invariants, negative-reserve paths and guided `democracia1976`; docs reference that artifact. | Open; current docs quote older runs. |
| **G5 — interaction quality** | Preset/War Room/theatre prototypes meet agreed task-time, misclick, screen-count and comprehension targets; exposure forecast matches the model. | Direction approved in D25; implementation and measurement open. |
| **G6 — visual and historical fidelity** | No label collisions; readable inline maps; every visual asset has date/source/licence/fact-vs-interpretation review; modern references are explicit. | Open; Archive collision reproduced and rights items unresolved. |
| **G7 — audio experience** | Rendered loudness/true-peak report, cue coverage for theatre/PREC/endings, mute/reduced/visibility proof and explicit CEO listening/taste sign-off. | **Open; closure blocker for the current CEO direction.** |
| **G8 — saves, language and docs** | Save floor/migrations documented and tested; EN theatre tail completed or explicitly accepted; headline counts generated/guarded. | Open; D25 requires EN theatre completion and explicit exclusions. |
| **G9 — human and platform checks** | CEO playtest recorded; screen-reader, real mobile/Android, visible Tauri, non-Chromium and performance checks completed or explicitly accepted as exclusions. | Pending; none may be silently claimed. |

**Closure rule:** do not resume D18/D17 until G1–G8 are green and G9 is either completed or explicitly accepted by the CEO. A GitHub demo can have narrower accepted exclusions than a commercial release, but the distinction must be written down.

## 7. Decisions requested and recorded

These are product/taste/rights decisions, not routine engineering questions:

1. **Audio direction:** confirm whether the previous no-listening constraint still holds. Recommendation: approve objective/engine/foley work now, but require an explicit listening pass before final audio sign-off; choose the original-score path only after demo cues.
2. **Interaction direction:** approve restoring the four presets, the two-step War Room and reduced theatre-queue consumption. Recommendation: yes, while preserving the map/verification identity and deterministic save shape.
3. **Visual fidelity standard:** decide how documentary the real-person illustrations and place images must be. Recommendation: keep the house style only with explicit interpretive labels and History Desk review; use period images for period scenes and separate modern references.
4. **Rights choices:** decide `spinola.jpg` and the CC BY-SA approach. Recommendation: replace `spinola` until its RTP-origin status is explicitly cleared, and finish all PD/CC verification before release claims.
5. **Closure exclusions:** decide the EN theatre tail and which manual platform/screen-reader checks are mandatory for this GitHub core closure. Recommendation: complete the EN tail or label it as an accepted limitation; never describe it as full localisation meanwhile.

**CEO answers recorded in D25 (2026-12-19):** objective audio work first, with demo listening before audio sign-off; approve the presets/two-step War Room/current-phase theatre prototypes; use documentary visual labels with modern references separated; replace `spinola.jpg` until clearance; complete EN theatre and record manual/device exclusions explicitly. The direction is settled, but product implementation still requires a separately scoped block and the normal evidence gate.

The Lead can proceed with the P0 engineering/evidence fixes, layout/measurement prototypes, asset-register mechanics and reproducible reporting within that approved direction, subject to the normal evidence gate.

## 8. What not to do

- Do not respond to density by adding another rail, meter or modal.
- Do not respond to “music is bad” by only raising gain or adding more oscillator notes.
- Do not call current Natural Earth outlines period-authentic merely because they are geographically detailed.
- Do not treat a caption or an automated a11y pass as proof of historical fidelity or absence of visual collisions.
- Do not start new seats or eras while the existing core’s trust and experience gates remain open.

## 9. External research references

- Nielsen Norman Group, **Progressive Disclosure** — defers advanced/rarely used features to secondary screens and can improve learnability, efficiency and error rate: <https://www.nngroup.com/articles/progressive-disclosure/>.
- Nielsen Norman Group, **Accordions on Desktop** — accordions reduce clutter but reduce visibility and increase interaction cost; use selectively: <https://www.nngroup.com/articles/accordions-on-desktop/>.
- W3C WAI, **Use a Clear and Understandable Page Structure** — logical sections, differentiated regions, headings and clear relationships; avoid dense undifferentiated text: <https://www.w3.org/WAI/WCAG2/supplemental/patterns/o2p03-page-structure/>.
- W3C WCAG 2.2, **Headings and Labels** — descriptive headings/labels help users orient themselves: <https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html>.
- Christopher Gerteis / Game Developer, **Bridging history and gameplay: Lessons from historiographical video game design** — historian/designer collaboration and critical use of sources: <https://www.gamedeveloper.com/design/bridging-history-and-gameplay-lessons-from-historiographical-video-game-design>.
- Starchild Music, **How Video Games Make Music Adapt** — practitioner overview of horizontal re-sequencing, vertical layering and transition craft; used as secondary practice guidance, not a standard: <https://starchild.music/blog/how-video-game-music-adapts>.
- Creative Commons, official licence/public-domain references — verify the exact licence and attribution/share-alike duties per asset: <https://creativecommons.org/share-your-work/cclicenses/> and <https://creativecommons.org/public-domain/#cc0>.
- Natural Earth terms and the project’s vendored-data notes — base geometry and licence provenance: <https://www.naturalearthdata.com/about/terms-of-use/> and `research/assets/geo/README.md`.

## 10. Limitations of this audit

- No full `npm run proof`, no human audio listening, no rendered post-fix LUFS/true-peak measurement, no manual screen-reader session, no real mobile/Android device, no visible Tauri window and no non-Chromium run was performed.
- The fresh browser probes used the development app and browser-only style injection for the Archive comparison; they did not modify the repository.
- Historical findings are limited to the project dossiers and cited asset/research documents. No new historical fact was asserted from memory.
- The numerical ratings are a prioritisation aid. The CEO’s playtest and explicit product decisions remain necessary for the final closure judgement.
