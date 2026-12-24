# Theatre-map visual placement evidence (D36, 2026-12-24)

## 1. Scope and candidate separation

This report covers the visual-placement follow-up to D35 direct theatre-map navigation. The release candidate intentionally contains the D34 documentation follow-up, D35 navigation and D36 placement. It excludes the pre-existing ambience/audio product changes, their proof instrumentation and the paused `src/content/era1961/private.ts` epilogue edit. Those files remain uncommitted in the original worktree.

Two mixed files were staged by content, not copied wholesale:

- `scripts/proof.mjs`: D35/D36 map machinery and assertions are included; the four ambience slider/input-count hunks are excluded.
- `src/i18n.tsx`: D35 inspector instructions/labels are included; ambience settings and the ambience reduced-sound hint are excluded.

`tests/desktop.test.ts` also normalises historical absolute Tauri artifact paths to their `proof/platform/` repository-relative suffix. The first isolated-worktree check proved that the old test derived `../../home/...` paths outside the candidate repository; the fix changes no historical evidence or platform result.

## 2. Baseline and root cause

The paint-order-corrected static baseline covered **140 phase/zoom cases, 521 labels and 236 callouts**. It found **44 text/furniture overlaps and 44 symbol/furniture overlaps**. Insets are painted before labels and are not counted as occluders; an earlier audit that included them was invalid.

Real-browser baseline evidence showed:

- Cacheu covered by the cartouche at 100/125/150%.
- «ARQUIPÉLAGO DOS BIJAGÓS» covered by a callout at 100/125%.
- «MALAWI» covered by the Tete cartouche at inline/expanded 100%; per-character probing measured the final glyph cell intersection at `92.606` screen px².

The root cause was independent soft scoring of labels, callouts and furniture. A low-scoring overlap could win, and moving one layer could create a conflict in another.

## 3. Implementation

- `placeLabels` treats furniture as a hard obstacle when any clear candidate exists, adds escape candidates and retains the least-bad fallback when no clear candidate exists so information is never dropped.
- `layoutCallouts` filters to clear candidates across furniture, labels, annotations and earlier callouts, with the same no-drop fallback.
- `annotationObstacleRect` uses conservative text metrics and the exact bounding box after SVG rotation.
- `layoutFurnitureAndLabels` jointly evaluates cartouche/stamp corners, label displacement and overlap cost. `FURNITURE_SWITCH_PENALTY = 100` preserves preferred corners unless the conflict cost justifies moving them.
- `TheatreMap.tsx` consumes that shared layout for both inline and expanded maps.
- The editorial «MALAWI» annotation moves from `{x:770,y:280}` to `{x:770,y:240}`; geography and historical text are unchanged.
- `scripts/proof.mjs` now measures visible point/annotation labels against cartouche, stamp and callout backgrounds at 100/125/150/175/200% and expanded 100% for Cacheu and Tete. Insets are excluded for the paint-order reason above.

## 4. Static and focused verification

The permanent geometry suite has **66 passing tests**. Its all-case regression checks all 140 phase/zoom combinations, preserves **521/521 labels and 236/236 callouts**, and rejects label/callout/annotation/symbol collisions with furniture. Separate tests pin preferred-corner stability, label and callout fallback behaviour, clear-candidate selection and exact rotated rectangles.

The post-fix approximate audit reports zero furniture/symbol collisions. It retains two conservative rectangle estimates for the same Tete «MALAWI»/Zóbuè label-callout pair; these are not reported as real glyph occlusion. Actual browser glyph boxes are zero in the proof below.

Mutation testing caught all five final mutants:

1. Restoring «MALAWI» to y=280 fails the all-case regression.
2. Disabling the label hard-obstacle filter fails the clear/fallback regression.
3. Disabling joint cartouche corner search fails the all-case regression.
4. Replacing exact rotation with identity fails the rotated-rectangle regression.
5. Disabling callout clear-candidate filtering fails the isolated callout regression with a measured `20,306`-unit overlap.

The callout mutant initially survived twice because other scoring penalties masked the defect. The final test removes those other obstacles and pins the score boundary at weight `0.000001`; this is a tested regression, not a claim that the first test version was adequate.

## 5. Isolated candidate gate evidence

The diagnostic candidate tree was exported from the staged index into a separate worktree; original-index and candidate tree hashes matched at `7589001debbd67b928f0623f7117f4a972636a5e` before documentation was added.

- `VITE_TELEMETRY=0 npm run check` exited **0**: **78 suites / 852 tests**, typecheck, ESLint zero warnings, build, a11y **0/11**, **43 Python tests**, visual-rights **0 failures**. Log: `/tmp/gc-map-candidate-check-diagnostic-2.log`.
- `VITE_BASE=/ VITE_TELEMETRY=0 npm run proof` exited **0**: `run-yAQGje`, **379 shots / 82 scenes / 1 alternative / 0 console errors / 0 overflow**. Log: `/tmp/gc-map-candidate-proof-diagnostic.log`; staging: `/tmp/gc-map-candidate/proof/tmp/run-yAQGje`.
- Proof provenance: source commit `c3c306d1d6065cf5381422190ce5e16ca8c4c70e`, source-tree SHA-256 `e03a105813ee45553d2816035b4efc4a9f18db0e6a131d20f2d5f98fd530e07e`, 74 dist files, dist manifest `571d7e8164e9446f344b4ddec5e8e384b1c6f833f61747dc74644494e745f984`, artifact manifest `cd81f0a68fd9ac45ed9f6025cec01a6e2fc3e901d67083bcf031d4e9c2872f62`, `currentProvenanceMatches:true` and unchanged snapshot/filesystem manifests.
- This was a dirty pre-commit candidate, **not clean-pin or publication evidence**. No published-root file was changed.

The final exact-tree gate follows the documentation/pin edits. Its run ID and result are recorded in the commit message and CEO report rather than written back into this report afterward, which would invalidate the gate.

## 6. Real-browser placement results

`run-yAQGje` logged `map label placement ok@guine_bolanhas` and `map label placement ok@tete_frente` with zero overlaps at every tested zoom and expanded 100%.

- Cacheu is present at inline 100/125/150% and expanded 100%. At 175/200% it is outside the current camera; the proof does not misreport that as a missing-label regression. All visible labels have zero measured occlusion at those zooms.
- «MALAWI» is present at every tested zoom and expanded 100%, with zero measured occlusion.
- Independent ad-hoc Chromium audits also completed expand → close → reopen → close with zero console errors. Logs: `/tmp/gc-map-rotation.json` and `/tmp/gc-map-tete-tete-rotation.json`.
- The per-character «MALAWI» probe reports zero intersection for every glyph after the move.

## 7. Residual limits

- CEO playtest and subjective map legibility remain open; zero measured rectangle intersection is not a human taste verdict.
- Real screen-reader, physical touch/pointercancel, non-Chromium and target-hardware checks remain unrun.
- The static all-case audit uses conservative rectangles and does not prove glyph-perfect clearance for every map. The real-browser assertion is deliberately targeted at the reported Cacheu/Tete regressions.
- Clean-pin proof, hosted CI, publication, external rights, human audio/target compliance and formal CC-1 closure remain separate. This report does not close the core.
